# Adapté de x20-radio/Makefile, Copyright (c) 2020-21 J. M. Spivey
all: emoji.hex dessin.hex

MB = ../baremetal-v2/microbian
CC = arm-none-eabi-gcc
CPU = -mcpu=cortex-m4 -mthumb
CFLAGS = -O -g -Wall -ffreestanding -I$(MB)
STARTUP = $(MB)/microbian.a $(MB)/startup.o

emoji.o dessin.o commun.o commun-test.o: commun.h $(MB)/microbian.h $(MB)/hardware.h

%.o: %.c
	$(CC) $(CPU) $(CFLAGS) -c $< -o $@

commun-test.o: commun.c
	$(CC) $(CPU) $(CFLAGS) -DTEST_LOOPBACK -c commun.c -o $@

$(MB)/microbian.a:
	$(MAKE) -C $(MB) all

$(MB)/startup.o: | $(MB)/microbian.a
	$(MAKE) -C $(MB) startup.o

%.elf: %.o commun.o $(STARTUP)
	$(CC) $(CPU) -T $(MB)/device.ld $^ -nostdlib -lgcc -lc -o $@
	arm-none-eabi-size $@

%-test.elf: %.o commun-test.o $(STARTUP)
	$(CC) $(CPU) -T $(MB)/device.ld $^ -nostdlib -lgcc -lc -o $@
	arm-none-eabi-size $@

%.hex: %.elf
	arm-none-eabi-objcopy -O ihex $< $@

clean:
	rm -f *.hex *.elf *.o

.SECONDARY:
.PHONY: clean all
