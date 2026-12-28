# Read metadata only. Never source the package installation scripts.
function emit() {
	if (!name || !desc) return
	if (name ~ /^(r2api-|r2pipe-|r2papi-|r2b-|capstone-|libuing|libdwarf|keystone-lib|ssdeep-lib|unicorn-lib|wxwidgets|miasm)/)
		kind = "Library"
	else if (name ~ /^(r2docker.*|r2con|r2ghidra-sleigh|r2skills-dev|vapi|zig-masm32)$/)
		kind = "Other"
	else if (plugin || desc ~ /plugin/ || name ~ /^(rlang-.*|dq|esilburner|esilsolve|fs-squash|gguf|io-ewf|pickledec|pwm|r2dec-duk|r2doom|r2lldb|r2msdn|r2sarif|r2snow|r2wakare|r2wiki|yara-r2)$/)
		kind = "Plugin"
	else
		kind = "Program"
	if (name == "r2skel") kind = "Program"
	if (url !~ /^https?:\/\/[[:alnum:]_.~+\/:=-]+$/) url = ""
	if (deps !~ /^[[:alnum:]_. +<>=-]*$/) deps = ""
	if (needs !~ /^[[:alnum:]_. +-]*$/) needs = ""
	if (name ~ /^[[:alnum:]_.+-]+$/) {
		row = name OFS kind OFS url OFS deps OFS needs
		sub(/[\t ]+$/, "", row)
		print row
	}
}
BEGIN { OFS = "\t" }
FNR == 1 {
	emit()
	name = FILENAME
	sub(/^.*\//, "", name)
	desc = url = deps = needs = plugin = ""
}
$1 == "R2PM_DESC" { desc = tolower($0) }
/R2PM_PLUGDIR/ { plugin = 1 }
$1 == "R2PM_GIT" || $1 == "R2PM_SVN" { url = $2; gsub(/"/, "", url) }
$1 == "R2PM_TGZ" && match($2, /https?:\/\/github.com\/[^\/]+\/[^\/]+/) {
	url = substr($2, RSTART, RLENGTH)
}
$1 == "R2PM_DEPS" || $1 == "R2PM_REQUIRES" || $1 == "R2PM_NEEDS" {
	key = $1
	sub(/^[^ \t]+[ \t]+/, "")
	gsub(/"/, "")
	if (key == "R2PM_NEEDS") needs = $0
	else if (!deps || key == "R2PM_REQUIRES") deps = $0
}
END { emit() }
