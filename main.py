# Fučík: Vjezd gladiátorů (zjednodušeně)
melody = [392, 415, 440, 466, 494, 523, 494, 523,
          392, 440, 392, 370, 392, 330, 392, 262]
obstacles: List[number] = []
kinds: List[number] = []

while True:
    obstacles = []
    kinds = []
    jump = 0
    score = 0
    delay = 300
    note = 0

    basic.clear_screen()
    music.play(music.built_in_playable_melody(Melodies.ENTERTAINER),
        music.PlaybackMode.UNTIL_DONE)

    playing = True
    while playing:
        # čekání mezi kroky + kontrola tlačítka A
        t = control.millis()
        while control.millis() - t < delay:
            if input.button_is_pressed(Button.A) and jump == 0:
                jump = 3
            basic.pause(10)

        # hudba: jedna nota na každý krok hry
        music.ring_tone(melody[note])
        note = (note + 1) % len(melody)

        # posun překážek
        for i in range(len(obstacles)):
            obstacles[i] = obstacles[i] - 1

        if len(obstacles) > 0 and obstacles[0] < 0:
            obstacles.remove_at(0)
            kinds.remove_at(0)
            score += 1
            delay = Math.max(120, delay - 5)

        # nová překážka: 0 = pozemní, 1 = létající
        if randint(0, 3) == 0:
            if len(obstacles) == 0 or obstacles[len(obstacles) - 1] < 1:
                obstacles.append(4)
                kinds.append(randint(0, 1))

        # stav hráče
        airborne = jump > 0
        if airborne:
            jump -= 1
        crouching = input.button_is_pressed(Button.B) and not airborne

        # vykreslení hráče
        basic.clear_screen()
        if airborne:
            led.plot_brightness(1, 1, 255)
            led.plot_brightness(1, 2, 255)
        elif crouching:
            led.plot_brightness(1, 4, 255)
        else:
            led.plot_brightness(1, 3, 255)
            led.plot_brightness(1, 4, 255)

        # vykreslení překážek a kolize
        for j in range(len(obstacles)):
            if kinds[j] == 0:
                led.plot_brightness(obstacles[j], 4, 120)
                if obstacles[j] == 1 and not airborne:
                    playing = False
            else:
                led.plot_brightness(obstacles[j], 2, 120)
                led.plot_brightness(obstacles[j], 3, 120)
                if obstacles[j] == 1 and not crouching:
                    playing = False

    # konec hry
    music.stop_all_sounds()
    music.play(music.built_in_playable_melody(Melodies.WAWAWAWAA),
        music.PlaybackMode.UNTIL_DONE)

    # počkej, až hráč pustí A (jinak by se hra hned restartovala)
    while input.button_is_pressed(Button.A):
        basic.pause(20)

    basic.show_icon(IconNames.SAD)
    basic.pause(1000)
    basic.show_string("skore")

    # ukazuj skóre dokola, dokud se nestiskne A
    waiting = True
    while waiting:
        basic.show_number(score)
        k = 0
        while k < 100 and waiting:
            if input.button_is_pressed(Button.A):
                waiting = False
            basic.pause(20)
            k += 1

    # pustit A před novou hrou
    while input.button_is_pressed(Button.A):
        basic.pause(20)