#include <stdio.h>
#include <string.h>

static const char *pass(void) {
	static char key[8] = "[QYZX89:";
	int i;
	for (i = 0; i < 8; i++) {
		key[i] ^= '3' + i;
	}
	return key;
}
static int chk(const char *a) {
	return strcmp (a, pass());
}

int main(int argc, char **argv) {
	if (argc < 2) {
		printf ("Usage: %s <password>\n", argv[0]);
		return 1;
	}
	printf ("%s\n", chk (argv[1])? "nope": "good dog");
}
