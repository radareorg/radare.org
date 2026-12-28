// make.v - bake a single self-contained advent page.
//
// Bundle advent.txt and the paired NN.txt sprites and NN.md talk notes.
// Inline the stylesheet and load the calendar script after its data.
//
// usage: v run make.v [--out FILE]
import os
import strings

// js_string quotes a string for use inside an inline script.
fn js_string(s string) string {
	mut out := strings.new_builder(s.len + 8)
	out.write_u8(`"`)
	for b in s.bytes() {
		match b {
			`\\` { out.write_string('\\\\') }
			`"` { out.write_string('\\"') }
			`<` { out.write_string('\\u003c') }
			`\n` { out.write_string('\\n') }
			`\r` { out.write_string('\\r') }
			`\t` { out.write_string('\\t') }
			else {
				if b < 0x20 {
					out.write_string('\\u00' + b.hex())
				} else {
					out.write_u8(b)
				}
			}
		}
	}
	out.write_u8(`"`)
	return out.str()
}

fn is_calendar_asset(name string) bool {
	return name == 'advent.txt' || (name.len >= 3 && name[0].is_digit() && name[1].is_digit()
		&& name[2..] in ['.txt', '.md'])
}

fn main() {
	root := os.dir(@FILE)
	mut out_path := os.join_path(root, 'index.html')

	args := os.args[1..]
	mut i := 0
	for i < args.len {
		arg := args[i]
		i++
		if arg == '--help' || arg == '-h' {
			println('usage: v run make.v [--out FILE]')
			return
		} else if arg == '--out' || arg == '-o' {
			if i >= args.len {
				eprintln('--out needs a filename')
				exit(1)
			}
			out_path = args[i]
			i++
		} else if arg.starts_with('--out=') {
			out_path = arg['--out='.len..]
		} else {
			eprintln('unknown argument: ${arg} (try --help)')
			exit(1)
		}
	}

	sprite_dir := os.join_path(root, 'sprites')
	dir_entries := os.ls(sprite_dir) or {
		eprintln('cannot open ${sprite_dir}: ${err}')
		exit(1)
	}
	mut names := dir_entries.filter(is_calendar_asset(it)
		&& os.is_file(os.join_path(sprite_dir, it))).clone()
	names.sort()
	if names.len == 0 {
		eprintln('no calendar assets in ${sprite_dir}')
		exit(1)
	}

	mut calendar_art := '""'
	mut sprites := []string{}
	mut talks := []string{}
	for name in names {
		path := os.join_path(sprite_dir, name)
		text := os.read_file(path) or {
			eprintln('cannot read ${path}: ${err}')
			exit(1)
		}
		literal := js_string(text.replace('\r\n', '\n'))
		if name == 'advent.txt' {
			calendar_art = literal
		} else {
			entry := '  ' + js_string(name[..2]) + ': ' + literal
			if name.ends_with('.md') {
				talks << entry
			} else {
				sprites << entry
			}
		}
	}
	bubble := $embed_file('sprites/bubble.txt').to_string().replace('\r\n', '\n')
	compact_banner := $embed_file('sprites/banner-compact.txt').to_string().replace('\r\n', '\n')
	calendar_js := 'const CALENDAR_ART = ${calendar_art};\n' +
		'const COMPACT_BANNER_ART = ${js_string(compact_banner)};\n' +
		'const BUBBLE_TEMPLATE = ${js_string(bubble)};\n' +
		'const SPRITES = {\n${sprites.join(',\n')}\n};\n' +
		'const TALKS = {\n${talks.join(',\n')}\n};\n'

	css := $embed_file('src/index.css').to_string().replace('\r\n', '\n').replace('</style', '<\\/style')
	js := $embed_file('src/index.js').to_string().replace('\r\n', '\n').replace('</script', '<\\/script')
	template := $embed_file('src/index.html').to_string().replace('\r\n', '\n')
	html := template.replace_each([r'${css}', css, r'${calendar_js}', calendar_js, r'${js}', js])

	os.write_file(out_path, html) or {
		eprintln('cannot write ${out_path}: ${err}')
		exit(1)
	}
	println('wrote ${out_path} (${sprites.len} sprites, ${talks.len} talks)')
}
