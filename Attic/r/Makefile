PAGES=index down docs pics me talks todo 
PAGES+=license community whouses history
PAGES+=blessr2 jobs fileformat arch
NBIN=node_modules/.bin
REMOTE?=/tmp/www
NODE=$(shell nodejs --help > /dev/null 2>&1 && echo nodejs || echo node)
PAGES+=js/index.js

all: node_modules/.installed
	set -e; for a in ${PAGES} ; do $(NODE) pp.js $$a.tmpl ; done
	mv js/index.js.html js/index.js

node_modules/.installed: package.json package-lock.json
	npm ci
	touch $@

indent: node_modules/.installed
	$(NBIN)/prettier --write pp.js js/index.js style.css

pub up:
	rsync -avz . ${REMOTE}

clean:
	rm -f *.html
