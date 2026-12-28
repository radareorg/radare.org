# Read metadata only. Never source the package installation scripts.
function emit() {
	if (!name || !desc) return
	if (url !~ /^https?:\/\/[[:alnum:]_.~+\/:=-]+$/) url = ""
	if (deps !~ /^[[:alnum:]_. +<>=-]*$/) deps = ""
	if (needs !~ /^[[:alnum:]_. +-]*$/) needs = ""
	if (name ~ /^[[:alnum:]_.+-]+$/) {
		row = name OFS url OFS deps OFS needs
		sub(/[\t ]+$/, "", row)
		print row
	}
}
BEGIN { OFS = "\t" }
FNR == 1 {
	emit()
	name = FILENAME
	sub(/^.*\//, "", name)
	desc = url = deps = needs = ""
}
$1 == "R2PM_DESC" { desc = 1 }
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
