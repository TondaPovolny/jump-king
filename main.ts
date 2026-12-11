let jump: number;
let score: number;
let delay: number;
let note: number;
let playing: boolean;
let t: number;
let airborne: any;
let crouching: any;
let waiting: boolean;
let k: number;
//  Fučík: Vjezd gladiátorů (zjednodušeně)
let melody = [392, 415, 440, 466, 494, 523, 494, 523, 392, 440, 392, 370, 392, 330, 392, 262]
let obstacles : number[] = []
let kinds : number[] = []
while (true) {
    obstacles = []
    kinds = []
    jump = 0
    score = 0
    delay = 300
    note = 0
    basic.clearScreen()
    music.play(music.builtInPlayableMelody(Melodies.Entertainer), music.PlaybackMode.UntilDone)
    playing = true
    while (playing) {
        //  čekání mezi kroky + kontrola tlačítka A
        t = control.millis()
        while (control.millis() - t < delay) {
            if (input.buttonIsPressed(Button.A) && jump == 0) {
                jump = 3
            }
            
            basic.pause(10)
        }
        //  hudba: jedna nota na každý krok hry
        music.ringTone(melody[note])
        note = (note + 1) % melody.length
        //  posun překážek
        for (let i = 0; i < obstacles.length; i++) {
            obstacles[i] = obstacles[i] - 1
        }
        if (obstacles.length > 0 && obstacles[0] < 0) {
            obstacles.removeAt(0)
            kinds.removeAt(0)
            score += 1
            delay = Math.max(120, delay - 5)
        }
        
        //  nová překážka: 0 = pozemní, 1 = létající
        if (randint(0, 3) == 0) {
            if (obstacles.length == 0 || obstacles[obstacles.length - 1] < 1) {
                obstacles.push(4)
                kinds.push(randint(0, 1))
            }
            
        }
        
        //  stav hráče
        airborne = jump > 0
        if (airborne) {
            jump -= 1
        }
        
        crouching = input.buttonIsPressed(Button.B) && !airborne
        //  vykreslení hráče
        basic.clearScreen()
        if (airborne) {
            led.plotBrightness(1, 1, 255)
            led.plotBrightness(1, 2, 255)
        } else if (crouching) {
            led.plotBrightness(1, 4, 255)
        } else {
            led.plotBrightness(1, 3, 255)
            led.plotBrightness(1, 4, 255)
        }
        
        //  vykreslení překážek a kolize
        for (let j = 0; j < obstacles.length; j++) {
            if (kinds[j] == 0) {
                led.plotBrightness(obstacles[j], 4, 120)
                if (obstacles[j] == 1 && !airborne) {
                    playing = false
                }
                
            } else {
                led.plotBrightness(obstacles[j], 2, 120)
                led.plotBrightness(obstacles[j], 3, 120)
                if (obstacles[j] == 1 && !crouching) {
                    playing = false
                }
                
            }
            
        }
    }
    //  konec hry
    music.stopAllSounds()
    music.play(music.builtInPlayableMelody(Melodies.Wawawawaa), music.PlaybackMode.UntilDone)
    //  počkej, až hráč pustí A (jinak by se hra hned restartovala)
    while (input.buttonIsPressed(Button.A)) {
        basic.pause(20)
    }
    basic.showIcon(IconNames.Sad)
    basic.pause(1000)
    basic.showString("skore")
    //  ukazuj skóre dokola, dokud se nestiskne A
    waiting = true
    while (waiting) {
        basic.showNumber(score)
        k = 0
        while (k < 100 && waiting) {
            if (input.buttonIsPressed(Button.A)) {
                waiting = false
            }
            
            basic.pause(20)
            k += 1
        }
    }
    //  pustit A před novou hrou
    while (input.buttonIsPressed(Button.A)) {
        basic.pause(20)
    }
}
