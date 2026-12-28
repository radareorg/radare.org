
## Surgery Operations

The `-O` (uppercase o) flag for **rabin2** gives us the ability to take a binary and perform some manipulations like changing the entrypoint address, resize a section, adding a library dependency and more. These operations are specific to every binary file format. So you must be 

```bash
$ rabin2 -O help
Usage: iO [expression]:
 e/0x8048000       change entrypoint
 d/s/1024          dump symbols
 d/S/.text         dump section
 r/.data/1024      resize section
 R                 remove RPATH
 a/l/libfoo.dylib  add library
 p/.data/rwx       change section permissions
 c                 show Codesign data
 C                 show LDID entitlements
$
```

As an example, we will change the entrypoint of an ELF program to change its behaviour, for example. To display the help message instead of running the **main**.

```console
$ cp /bin/ls .                        # copy /bin/ls into the current directory
$ rabin2 -x ls                        # extract the sliced machos from the fatmacho
ls.fat/ls.x86_64.0 created (48112)
ls.fat/ls.arm_64.1 created (89088)
$ cd ls.fat

$ ./ls.arm_64.1 -h                    # ls -h doesnt show any help wtf
ls.arm_64.1	ls.x86_64.0

0$ rabin2 -O e/0x100007174 ls         # lets patch the entrypoint 
usage: ls [-@ABCFGHILOPRSTUWXabcdefghiklmnopqrstuvwxy1%,] [--color=when] [-D format] [file ...]
0$
```

## Creating Tiny Executables

Anothe

```bash
$ rabin2 -C elf:cc trap.exe
$ ./trap.exe
zsh: trace trap  ./a.out
```
## Challenge

In today's challenge we need to create a small program, let's say, a program that calls the exit syscall with a specific value that we can use to check it worked by reading the **$?** variable from the shell. And then use `ih` and `iH` to 

