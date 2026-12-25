---
title: /dev/secret
description: A Minix 3 device driver that holds one secret at a time and only gives it back to its owner.
image: /images/archive/secret_keeper.png
alt: Terminal session where root writes to /dev/Secret, another user is denied, and root reads the secret back
start: 2026-03
tech: C, Minix 3
links:
  - label: Source on GitHub
    url: https://github.com/ltrush/minix-secret-keeper-driver
---

This is a character device driver for Minix 3 that lets processes store and retrieve a secret through `/dev/secret`. Only one user can hold the secret at a time, and only the owner can read it. The owner can hand it to another user with an `ioctl` call. I wrote it for my operating systems class at Cal Poly.

## Try it

This terminal follows the same rules as the driver. I already wrote a secret to it, so you’ll have to find a way in.

{% game "archive/secret" %}

## What I built

- `open()` logic that allows a single writer and only lets the owner read, returning `EACCES` or `ENOSPC` otherwise
- Read and write handlers that use `sys_safecopyto` and `sys_safecopyfrom` to move data between processes
- An `SSGRANT` ioctl for transferring ownership to another uid
- State save and restore, so the secret survives a live update of the driver

Language
: C (C89, ACK compiler)

OS
: Minix 3.1.8, using the System Event Framework (SEF)

## The reset logic

The trickiest part was deciding when to erase the secret. It should persist after the writer closes their file descriptor, so another process can come along and read it. But once anyone has opened it for reading, it should wipe itself when the last descriptor closes. That meant tracking both the open count and whether a read descriptor had ever been opened during the current ownership. Getting the order of those state changes right took more careful thought than anything else in the project.

## What I learned

This project gave me a feel for working below the filesystem. You can't use normal libc I/O, you can't seek, and when a user process hands you a buffer address, it's a virtual address in their address space, not yours. The kernel has to handle every byte transfer. It also made me treat the secret as raw bytes instead of a string, since there's no guarantee that it's printable or null-terminated.
