#include <stdio.h>
#include <stdlib.h>
#include <sys/ptrace.h>

int main() {
    // Attempt to use ptrace to detect a debugger
    if (ptrace(PTRACE_TRACEME, 0, NULL, NULL) == -1) {
        printf("Debugger detected!\n");
        return 1;
    }

    // No debugger detected, proceed normally
    printf("Hello, World!\n");
    return 0;
}
