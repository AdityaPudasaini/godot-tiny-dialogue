@tool
extends EditorImportPlugin
## Imports .dlg files as DialogueResource so preload("res://x.dlg") works.


func _get_importer_name() -> String:
	return "tiny_dialogue.dlg"

func _get_visible_name() -> String:
	return "Dialogue"

func _get_recognized_extensions() -> PackedStringArray:
	return ["dlg"]

func _get_save_extension() -> String:
	return "res"

func _get_resource_type() -> String:
	return "Resource"

func _get_priority() -> float:
	return 1.0

func _get_import_order() -> int:
	return 0

func _get_preset_count() -> int:
	return 1

func _get_preset_name(_preset_index: int) -> String:
	return "Default"

func _get_import_options(_path: String, _preset_index: int) -> Array[Dictionary]:
	return []

func _get_option_visibility(_path: String, _option_name: StringName, _options: Dictionary) -> bool:
	return true


func _import(source_file: String, save_path: String, _options: Dictionary,
		_platform_variants: Array[String], _gen_files: Array[String]) -> Error:
	var parser := DialogueParser.new()
	var resource := parser.parse_file(source_file)
	if resource == null:
		for message in parser.errors:
			push_error(message)
		return ERR_PARSE_ERROR
	return ResourceSaver.save(resource, "%s.%s" % [save_path, _get_save_extension()])
