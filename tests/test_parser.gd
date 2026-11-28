extends GutTest
## GUT tests (install GUT into addons/gut). Chosen over GdUnit4 for a smaller footprint.

func test_parses_example() -> void:
	var p := DialogueParser.new()
	var res := p.parse_text("label start\nGuard: Hi\nend\n")
	assert_not_null(res)
	assert_eq(res.get_label_index("start"), 0)
	assert_eq(res.nodes.size(), 2)
	assert_eq(res.nodes[0].speaker, "Guard")

func test_unknown_label_reports_line() -> void:
	var p := DialogueParser.new()
	var res := p.parse_text("label a\njump nowhere\n", "x.dlg")
	assert_null(res)
	assert_string_contains(p.errors[0], "x.dlg:2")

func test_content_before_label_is_error() -> void:
	var p := DialogueParser.new()
	assert_null(p.parse_text("Guard: Hi\n"))

func test_set_values() -> void:
	var p := DialogueParser.new()
	var res := p.parse_text('label a\nset x = 3\nset y = "hi"\nset z = true\nend\n')
	assert_eq(res.nodes[0].value, 3)
	assert_eq(res.nodes[1].value, "hi")
	assert_eq(res.nodes[2].value, true)
