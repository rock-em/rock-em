package problems

import (
	"context"
	"encoding/json"
	"testing"

	"github.com/rock-em/rock-em/backend/internal/testutil"
)

func TestImportAddsProblemOnce(t *testing.T) {
	db := testutil.NewTestDB(t)
	t.Cleanup(func() {
		db.Exec(context.Background(), `DELETE FROM problems WHERE slug='test-import-sum'`)
	})
	in := Input{
		Summary:     Summary{Slug: "test-import-sum", Title: "Import Sum", ShortDescription: "Add two numbers.", Difficulty: "easy", Category: "Math"},
		Topics:      []string{"Test Import Topic"},
		Description: "Return a + b.",
		Signature:   &Signature{Function: "add", Params: []Param{{Name: "a", Type: "int"}, {Name: "b", Type: "int"}}, Returns: "int"},
		Tests: []TestInput{{Kind: "example", Test: Test{
			Args:     []json.RawMessage{json.RawMessage("1"), json.RawMessage("2")},
			Expected: json.RawMessage("3"),
		}}},
	}

	if result, err := Import(t.Context(), db, in, false); err != nil || result != Added {
		t.Fatalf("first import: result=%v err=%v", result, err)
	}
	if result, err := Import(t.Context(), db, in, false); err != nil || result != Exists {
		t.Fatalf("second import: result=%v err=%v", result, err)
	}

	var title, topic string
	var tests int
	err := db.QueryRow(t.Context(), `SELECT p.title, (SELECT t.name FROM problem_topics pt JOIN topics t ON t.id=pt.topic_id WHERE pt.problem_id=p.id AND pt.is_primary), (SELECT count(*) FROM problem_tests WHERE problem_id=p.id) FROM problems p WHERE slug='test-import-sum'`).Scan(&title, &topic, &tests)
	if err != nil {
		t.Fatal(err)
	}
	if title != "Import Sum" || topic != "Math" || tests != 1 {
		t.Fatalf("stored title=%q topic=%q tests=%d", title, topic, tests)
	}
}

func TestImportUpdateOnlyTouchesUneditedImports(t *testing.T) {
	db := testutil.NewTestDB(t)
	t.Cleanup(func() {
		db.Exec(context.Background(), `DELETE FROM problems WHERE slug IN ('test-import-refresh','test-import-seeded')`)
	})
	in := Input{
		Summary:     Summary{Slug: "test-import-refresh", Title: "Old Title", ShortDescription: "Negate a number.", Difficulty: "easy", Category: "Math"},
		Description: "Return -n.",
		Signature:   &Signature{Function: "negate", Params: []Param{{Name: "n", Type: "int"}}, Returns: "int"},
		Tests:       []TestInput{{Kind: "example", Test: Test{Args: []json.RawMessage{json.RawMessage("1")}, Expected: json.RawMessage("-1")}}},
	}
	if _, err := Import(t.Context(), db, in, false); err != nil {
		t.Fatal(err)
	}
	title := func(slug string) string {
		var title string
		if err := db.QueryRow(t.Context(), `SELECT title FROM problems WHERE slug=$1`, slug).Scan(&title); err != nil {
			t.Fatal(err)
		}
		return title
	}

	in.Title = "New Title"
	if result, err := Import(t.Context(), db, in, true); err != nil || result != Updated || title(in.Slug) != "New Title" {
		t.Fatalf("refresh: result=%v err=%v title=%q", result, err, title(in.Slug))
	}

	// an admin edit after the import protects the row
	if _, err := db.Exec(t.Context(), `UPDATE problems SET title='Edited', updated_at=now()+interval '1 second' WHERE slug=$1`, in.Slug); err != nil {
		t.Fatal(err)
	}
	if result, err := Import(t.Context(), db, in, true); err != nil || result != Exists || title(in.Slug) != "Edited" {
		t.Fatalf("after edit: result=%v err=%v title=%q", result, err, title(in.Slug))
	}

	// rows that were never imported, like the seeded catalog, are left alone too
	if _, err := db.Exec(t.Context(), `INSERT INTO problems(slug,title,short_description,description,difficulty) VALUES('test-import-seeded','Seeded','Seeded.','Seeded.','easy')`); err != nil {
		t.Fatal(err)
	}
	in.Slug = "test-import-seeded"
	if result, err := Import(t.Context(), db, in, true); err != nil || result != Exists || title(in.Slug) != "Seeded" {
		t.Fatalf("seeded: result=%v err=%v title=%q", result, err, title(in.Slug))
	}
}

func TestImportRejectsInvalidProblem(t *testing.T) {
	db := testutil.NewTestDB(t)
	if _, err := Import(t.Context(), db, Input{Summary: Summary{Slug: "Bad Slug"}}, false); err != ErrInvalid {
		t.Fatalf("err = %v, want ErrInvalid", err)
	}
}
