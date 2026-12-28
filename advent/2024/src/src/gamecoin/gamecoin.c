// pancake @ advent of radare 2024 //
#include <stdio.h>
#include <string.h>
#include <unistd.h>
#include <stdint.h>
#include <stdlib.h>
#include <termios.h>
#include <stdbool.h>

#define DISTANCE 8
#define WIDTH 5

typedef struct {
	char name[32];
	bool done;
	int pos;
	int coins;
	int lives;
	char space[WIDTH * DISTANCE];
} GameStatus;

static void disableCanonicalMode(struct termios *oldt) {
	tcgetattr (STDIN_FILENO, oldt);
	struct termios newt = *oldt;
	newt.c_lflag &= ~(ICANON | ECHO);
	tcsetattr(STDIN_FILENO, TCSANOW, &newt);
}

static void restoreCanonicalMode(struct termios *oldt) {
	tcsetattr(STDIN_FILENO, TCSANOW, oldt);
}

static void drawHud(GameStatus *gs) {
	printf ("\n[ LIVES %d   COINS %d ]\n", gs->lives, gs->coins);
	printf ("Keys: Move with HL, Fire with SPACE, Q to quit\n");
}

static void drawShip(GameStatus *gs) {
	int p = gs->pos;
	printf ("   ");
	while (p--) {
		printf ("   ");
	}
	printf ("/U\\");
}

static char randomSprite() {
	const char sprites[] = ".  x. ";
	return sprites[rand() % strlen (sprites)];
}

static void moveSpace(GameStatus *gs) {
	int pos = gs->pos;
	int x, y;
	char hit = gs->space[pos + (WIDTH * (DISTANCE - 1))];
	switch (hit) {
	case '.':
		gs->coins++;
		break;
	case 'x':
		gs->lives--;
		break;
	}
	for (y = DISTANCE - 1; y > 0 ; y--) {
		for (x = 0; x < WIDTH ; x++) {
			char ch = gs->space[x + ((y-1) * WIDTH)];
			if (ch == '|') {
				gs->space[x + (y * WIDTH)] = ch;
			} else {
				gs->space[x + (y * WIDTH)] = ch;
			}
		}
	}
	for (x = 0; x < WIDTH; x++) {
		gs->space[x] = randomSprite ();
	}
}

static void drawFire(GameStatus *gs) {
	int y;
	int pos = gs->pos;
	for (y = 0; y < DISTANCE ; y++) {
		gs->space[pos + (y * WIDTH)] = '|';
	}
}

static void drawSpace(GameStatus *gs) {
	printf ("\x1b[2J");
	int x, y;
	printf ("  .-----------------.\n");
	for (y = 0; y < DISTANCE ; y++) {
		printf ("  |");
		for (x = 0; x < WIDTH ; x++) {
			char ch = gs->space[x + (y * WIDTH)];
			printf (" %c ", ch?ch: ' ');
		}
		printf ("  |\n");
	}
}

int main() {
	struct termios oldt;
	disableCanonicalMode (&oldt);
	GameStatus *gs = NULL;
	srand (getpid ());
repeat:
	gs = calloc (sizeof (GameStatus), 1);
	gs->lives = 3;
	while (!gs->done && gs->lives > 0) {
		moveSpace (gs);
		drawSpace (gs);
		drawShip (gs);
		drawHud (gs);
		fflush (stdout);
		char ch;
		read (0, &ch, 1);
		switch (ch) {
		case 'q':
			printf ("\n\n");
			gs->done = true;
			break;
		case ' ': // fire
			if (gs->coins > 5) {
				gs->coins -= 5;
				drawFire (gs);
			}
			break;
		case 'l':
			if (gs->pos < 4) {
				gs->pos++;
			}
			break;
		case 'h':
			if (gs->pos > 0) {
				gs->pos--;
			}
			break;
		}
	}
	printf ("\n\nCoins Collected: %d\n", gs->coins);
	printf ("Lives left: %d\n", gs->lives);
	restoreCanonicalMode (&oldt);
	if (gs->lives == 0) {
		printf ("\n!!! YOU ARE DEAD !!!\n");
		printf ("Enter your name: ");
		fflush (stdout);
		fgets (gs->name, sizeof (gs->name), stdin);
	}
	disableCanonicalMode (&oldt);
	printf ("Play Again? (Y/n)");
	fflush (stdout);
	char ch;
	read (0, &ch, 1);
	printf ("\n");
	if (ch != 'n') {
		goto repeat;
	}
	restoreCanonicalMode (&oldt);
	return 0;
}
