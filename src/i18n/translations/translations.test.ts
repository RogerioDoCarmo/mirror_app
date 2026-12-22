import { translations } from './index';

describe('camera control translations', () => {
  it.each([
    ['en', 'Switch camera', 'Show mirror view', 'Show as others see you'],
    ['pt', 'Alternar câmera', 'Mostrar visão de espelho', 'Mostrar como os outros veem você'],
    ['es', 'Cambiar de cámara', 'Mostrar vista de espejo', 'Mostrar como te ven los demás'],
    ['ja', 'カメラを切り替える', 'ミラー表示にする', '他の人から見える向きで表示'],
  ] as const)(
    '%s has the switch-camera and mirror labels',
    (locale, switchCamera, mirror, others) => {
      expect(translations[locale]['camera.switchCamera']).toBe(switchCamera);
      expect(translations[locale]['camera.showMirrorView']).toBe(mirror);
      expect(translations[locale]['camera.showAsOthersSeeYou']).toBe(others);
    },
  );

  it('gives the two mirror states different labels in every locale', () => {
    for (const map of Object.values(translations)) {
      expect(map['camera.showMirrorView']).not.toBe(map['camera.showAsOthersSeeYou']);
    }
  });
});

describe('flip hint translations', () => {
  it.each([
    ['en', 'Swipe to see yourself as others do'],
    ['pt', 'Deslize para se ver como os outros veem'],
    ['es', 'Desliza para verte como te ven los demás'],
    ['ja', 'スワイプして他の人から見た自分を表示'],
  ] as const)('%s has the flip hint', (locale, hint) => {
    expect(translations[locale]['camera.flipHint']).toBe(hint);
  });
});

describe('flashlight and zoom hint translations', () => {
  it.each([
    ['en', 'Turn flashlight on', 'Turn flashlight off', 'Pinch to zoom'],
    ['pt', 'Ligar a lanterna', 'Desligar a lanterna', 'Pince para ampliar'],
    ['es', 'Encender la linterna', 'Apagar la linterna', 'Pellizca para hacer zoom'],
    ['ja', 'ライトをつける', 'ライトを消す', 'ピンチでズーム'],
  ] as const)('%s has the flashlight labels and the zoom hint', (locale, on, off, hint) => {
    expect(translations[locale]['camera.turnTorchOn']).toBe(on);
    expect(translations[locale]['camera.turnTorchOff']).toBe(off);
    expect(translations[locale]['camera.zoomHint']).toBe(hint);
  });

  it('gives the two flashlight states different labels in every locale', () => {
    for (const map of Object.values(translations)) {
      expect(map['camera.turnTorchOn']).not.toBe(map['camera.turnTorchOff']);
    }
  });

  it.each([
    ['en', 'Hide buttons', 'Show buttons', 'Tap to show the buttons'],
    ['pt', 'Ocultar botões', 'Mostrar botões', 'Toque para mostrar os botões'],
    ['es', 'Ocultar botones', 'Mostrar botones', 'Toca para mostrar los botones'],
    ['ja', 'ボタンを隠す', 'ボタンを表示', 'タップしてボタンを表示'],
  ] as const)(
    '%s names the buttons that hide and show the controls',
    (locale, hide, show, hint) => {
      expect(translations[locale]['camera.hideControls']).toBe(hide);
      expect(translations[locale]['camera.showControls']).toBe(show);
      expect(translations[locale]['camera.showControlsHint']).toBe(hint);
    },
  );
});
