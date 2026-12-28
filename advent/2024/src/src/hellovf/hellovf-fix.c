#include <stdio.h>
#include <string.h>


int main(int argc, char **argv) {
	char stack[32];
	if (argc < 2) {
		strcpy (stack, "world");
	} else {
		strncpy (stack, argv[1], sizeof (stack) - 1);
	}
	printf ("Hello %s\n", stack);
	return 0;
}
