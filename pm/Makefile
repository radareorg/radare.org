R2PM ?= r2pm
DB ?= $(shell $(R2PM) -H R2PM_DBDIR)

.PHONY: all clean r2pm.json index.html
all: index.html

r2pm.json:
	$(R2PM) -Asj > $@.tmp
	@grep -q '"name"' $@.tmp || { echo "No packages. Run r2pm -U first."; exit 1; }
	mv $@.tmp $@

index.html: r2pm.json
	@set -e; { \
		cat head.html style.css; \
		echo '</style>'; \
		sed "s|LOGO|$$(base64 < img/logo.png | tr -d '\n')|" body.html; \
		echo '<script type="application/json" id="packages">'; \
		sed 's/</\\u003c/g' r2pm.json; \
		echo '</script><script type="text/plain" id="recipes">'; \
		if test -n "$(DB)" && test -d "$(DB)"; then \
			awk -f recipes.awk "$(DB)"/*; \
		fi; \
		echo '</script><script>'; \
		echo "const stars ="; cat star.json; echo ";"; \
		echo 'const images = ['; \
		for file in img/*.* img/*_screenshots/*.*; do \
			case "$$file" in *[!a-zA-Z0-9_./+-]*) continue;; esac; \
			case "$$file" in *.jpg|*.png|*.webp|*.svg) echo "\"$$file\",";; esac; \
		done; \
		echo '];'; \
		cat catalog.js; \
		echo '</script></body></html>'; \
	} > $@.tmp; mv $@.tmp $@

clean:
	rm -f index.html index.html.tmp r2pm.json r2pm.json.tmp
