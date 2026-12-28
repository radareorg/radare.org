all:
	$(CC) -fno-stack-protector -D_FORTIFY_SOURCE=0 -o hellovf hellovf.c
	$(CC) -fno-stack-protector -D_FORTIFY_SOURCE=0 -o hellovf-fix hellovf-fix.c
	rm -f hellovf.zip
	zip -9 hellovf.zip hellovf hellovf-fix
	base64 -w 78 < hellovf.zip
