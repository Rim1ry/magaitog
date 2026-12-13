import React from 'react';
import { DimensionValue, StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Line, Path, Rect } from 'react-native-svg';

export interface WorkSilhouetteProps {
  workNumber: number;
  aspectRatio?: number;
  width?: DimensionValue;
  height?: DimensionValue;
  borderRadius?: number;
}

const BG = '#EFE8D9';
const TONE_LIGHT = '#E2D6BE';
const TONE_MID = '#DBCBAE';
const TONE_DARK = '#CDBFA2';
const SHADOW_INK = '#1C1A17';

function renderComposition(workNumber: number) {
  switch (workNumber) {
    // 1. «Начало» — гипсовая плита с неровным краем и трещинами
    case 1:
      return (
        <>
          <Ellipse cx={170} cy={358} rx={92} ry={13} fill={SHADOW_INK} opacity={0.07} />
          <Path
            d="M112 94 L218 86 L232 146 L216 208 L226 346 L108 352 L116 226 Z"
            fill={TONE_LIGHT}
          />
          <Path
            d="M218 86 L232 146 L216 208 L226 346 L202 348 L198 196 L208 144 Z"
            fill={TONE_MID}
          />
          <Path
            d="M126 146 Q152 156 174 142 T210 154"
            fill="none"
            stroke={TONE_DARK}
            strokeWidth={1.6}
          />
          <Path
            d="M134 244 Q158 232 182 252"
            fill="none"
            stroke={TONE_DARK}
            strokeWidth={1.4}
          />
        </>
      );

    // 2. «Слепок» — восковой слепок на низком постаменте
    case 2:
      return (
        <>
          <Ellipse cx={170} cy={354} rx={104} ry={14} fill={SHADOW_INK} opacity={0.07} />
          <Rect x={78} y={248} width={184} height={96} rx={4} fill={TONE_MID} />
          <Rect x={78} y={248} width={184} height={18} rx={3} fill={TONE_LIGHT} />
          <Path
            d="M112 248 C110 210 132 182 170 180 C208 178 230 206 228 248 Z"
            fill={TONE_LIGHT}
          />
          <Ellipse cx={168} cy={216} rx={26} ry={14} fill={SHADOW_INK} opacity={0.07} />
          <Path
            d="M148 214 C156 226 180 226 188 214"
            fill="none"
            stroke={TONE_DARK}
            strokeWidth={1.5}
          />
        </>
      );

    // 3. «Порог» — тёмная деревянная рама-порог без гвоздей
    case 3:
      return (
        <>
          <Ellipse cx={170} cy={360} rx={106} ry={12} fill={SHADOW_INK} opacity={0.07} />
          <Rect x={86} y={118} width={22} height={238} rx={2} fill={TONE_DARK} />
          <Rect x={232} y={118} width={22} height={238} rx={2} fill={TONE_DARK} />
          <Rect x={72} y={106} width={196} height={22} rx={2} fill={TONE_MID} />
          <Rect x={108} y={128} width={124} height={228} fill={BG} />
          <Line x1={97} y1={106} x2={97} y2={128} stroke={SHADOW_INK} strokeOpacity={0.09} strokeWidth={1.5} />
          <Line x1={243} y1={106} x2={243} y2={128} stroke={SHADOW_INK} strokeOpacity={0.09} strokeWidth={1.5} />
          <Path d="M108 356 L128 332 L212 332 L232 356 Z" fill={SHADOW_INK} opacity={0.05} />
        </>
      );

    // 4. «След» — длинная полоса бумаги на стене со следами шагов
    case 4:
      return (
        <>
          <Path
            d="M124 58 L212 58 L216 322 C216 342 204 356 184 358 L124 344 Z"
            fill={TONE_LIGHT}
          />
          <Path
            d="M212 58 L224 316 C224 338 206 356 184 358 L216 322 Z"
            fill={SHADOW_INK}
            opacity={0.07}
          />
          <Circle cx={154} cy={118} r={4} fill={TONE_DARK} />
          <Circle cx={182} cy={154} r={4.5} fill={TONE_DARK} />
          <Circle cx={152} cy={194} r={4} fill={TONE_DARK} />
          <Circle cx={184} cy={236} r={4.5} fill={TONE_DARK} />
          <Circle cx={156} cy={278} r={4} fill={TONE_DARK} />
          <Line x1={126} y1={174} x2={212} y2={178} stroke={TONE_MID} strokeWidth={1.5} />
          <Line x1={125} y1={260} x2={214} y2={256} stroke={TONE_MID} strokeWidth={1.5} />
        </>
      );

    // 5. «Тишина» — гипсовая форма на войлочном основании (эталон из ui/index.html)
    case 5:
      return (
        <>
          <Ellipse cx={170} cy={352} rx={96} ry={14} fill={SHADOW_INK} opacity={0.07} />
          <Path
            d="M170 96 C 208 96, 226 132, 224 190 C 222 250, 206 330, 170 340 C 134 330, 118 250, 116 190 C 114 132, 132 96, 170 96 Z"
            fill={TONE_LIGHT}
          />
          <Path
            d="M170 96 C 196 96, 212 124, 212 170"
            fill="none"
            stroke={TONE_DARK}
            strokeWidth={1.5}
          />
          <Path
            d="M120 214 C 140 208, 198 210, 220 216"
            fill="none"
            stroke={TONE_DARK}
            strokeWidth={1.5}
          />
          <Ellipse cx={170} cy={206} rx={34} ry={8} fill={SHADOW_INK} opacity={0.05} />
        </>
      );

    // 6. «Дыхание» — подвешенный войлочный мешок со складками у пола
    case 6:
      return (
        <>
          <Line x1={170} y1={24} x2={170} y2={92} stroke={TONE_DARK} strokeWidth={2} />
          <Ellipse cx={170} cy={358} rx={78} ry={12} fill={SHADOW_INK} opacity={0.07} />
          <Path
            d="M160 92 L180 92 C214 156 226 248 216 336 C210 354 130 354 124 336 C114 248 126 156 160 92 Z"
            fill={TONE_MID}
          />
          <Path
            d="M138 332 Q154 344 170 332 T202 332"
            fill="none"
            stroke={TONE_DARK}
            strokeWidth={1.8}
          />
          <Path
            d="M144 218 C160 226 180 226 196 218"
            fill="none"
            stroke={TONE_LIGHT}
            strokeWidth={1.5}
          />
        </>
      );

    // 7. «Вес» — тяжёлый свинцовый брус на тонкой прогнувшейся опоре
    case 7:
      return (
        <>
          <Ellipse cx={170} cy={344} rx={112} ry={11} fill={SHADOW_INK} opacity={0.07} />
          <Rect x={64} y={196} width={212} height={64} rx={3} fill={TONE_DARK} />
          <Rect x={64} y={196} width={212} height={14} rx={2} fill={TONE_MID} />
          <Path
            d="M128 260 Q134 298 128 336"
            fill="none"
            stroke={SHADOW_INK}
            strokeOpacity={0.18}
            strokeWidth={3}
          />
          <Path
            d="M212 260 Q206 298 212 336"
            fill="none"
            stroke={SHADOW_INK}
            strokeOpacity={0.18}
            strokeWidth={3}
          />
          <Circle cx={136} cy={218} r={5} fill={SHADOW_INK} opacity={0.07} />
          <Circle cx={152} cy={222} r={4} fill={SHADOW_INK} opacity={0.07} />
        </>
      );

    // 8. «Шов» — две неровные полосы ткани, сшитые крупным стежком по центру
    case 8:
      return (
        <>
          <Path
            d="M104 68 L168 68 L168 332 Q136 340 104 326 Z"
            fill={TONE_LIGHT}
          />
          <Path
            d="M172 68 L236 68 L236 356 Q204 348 172 356 Z"
            fill={TONE_MID}
          />
          <Line
            x1={170}
            y1={76}
            x2={170}
            y2={336}
            stroke={TONE_DARK}
            strokeWidth={2.5}
            strokeDasharray="6 10"
          />
          <Path
            d="M162 118 L178 124 M162 166 L178 172 M162 214 L178 220 M162 262 L178 268"
            stroke={SHADOW_INK}
            strokeOpacity={0.14}
            strokeWidth={1.6}
          />
        </>
      );

    // 9. «Сдвиг» — кинетическая наклонная пластина рядом с неподвижной
    case 9:
      return (
        <>
          <Ellipse cx={170} cy={356} rx={96} ry={12} fill={SHADOW_INK} opacity={0.07} />
          <Rect x={112} y={88} width={44} height={262} fill={TONE_MID} />
          <Path d="M180 86 L224 94 L204 352 L162 346 Z" fill={TONE_DARK} />
          <Circle cx={183} cy={342} r={5} fill={SHADOW_INK} opacity={0.14} />
          <Path d="M156 350 L178 354" stroke={TONE_DARK} strokeWidth={1.5} />
        </>
      );

    // 10. «Ось» — высокая проволочная конструкция на одной точке опоры
    case 10:
      return (
        <>
          <Ellipse cx={170} cy={358} rx={52} ry={9} fill={SHADOW_INK} opacity={0.07} />
          <Path
            d="M170 354 L126 116 L170 58 L214 116 Z"
            fill="none"
            stroke={TONE_DARK}
            strokeWidth={2}
          />
          <Path
            d="M170 354 L146 156 L194 156 Z"
            fill="none"
            stroke={TONE_MID}
            strokeWidth={1.6}
          />
          <Line x1={170} y1={58} x2={170} y2={354} stroke={SHADOW_INK} strokeOpacity={0.12} strokeWidth={1.4} />
          <Circle cx={170} cy={116} r={3.5} fill={TONE_DARK} />
          <Circle cx={170} cy={354} r={3.5} fill={SHADOW_INK} opacity={0.2} />
        </>
      );

    // 11. «Тень» — стена с прорезанными желобами и тенью на полу
    case 11:
      return (
        <>
          <Rect x={82} y={66} width={176} height={214} fill={TONE_LIGHT} />
          <Rect x={122} y={92} width={14} height={164} rx={7} fill={TONE_DARK} />
          <Rect x={164} y={92} width={14} height={164} rx={7} fill={TONE_DARK} />
          <Rect x={206} y={92} width={14} height={164} rx={7} fill={TONE_DARK} />
          <Path d="M82 280 L258 280 L294 362 L52 362 Z" fill={TONE_MID} opacity={0.65} />
          <Path d="M122 280 L136 280 L118 352 L98 352 Z" fill={SHADOW_INK} opacity={0.07} />
          <Path d="M164 280 L178 280 L172 352 L152 352 Z" fill={SHADOW_INK} opacity={0.07} />
          <Path d="M206 280 L220 280 L226 352 L206 352 Z" fill={SHADOW_INK} opacity={0.07} />
        </>
      );

    // 12. «Рывок» — расколотый камень со стальной стяжкой
    case 12:
      return (
        <>
          <Ellipse cx={170} cy={344} rx={104} ry={13} fill={SHADOW_INK} opacity={0.07} />
          <Path
            d="M78 186 L142 162 L154 218 L142 274 L150 332 L78 332 Z"
            fill={TONE_DARK}
          />
          <Path
            d="M196 168 L262 192 L262 332 L192 332 L198 268 L186 214 Z"
            fill={TONE_MID}
          />
          <Line
            x1={146}
            y1={246}
            x2={196}
            y2={246}
            stroke={SHADOW_INK}
            strokeOpacity={0.22}
            strokeWidth={3}
          />
        </>
      );

    // 13. «Пауза» — горизонтальная мраморная плита с чашей воды
    case 13:
      return (
        <>
          <Ellipse cx={170} cy={334} rx={114} ry={14} fill={SHADOW_INK} opacity={0.07} />
          <Path d="M62 232 L278 232 L264 316 L76 316 Z" fill={TONE_MID} />
          <Ellipse cx={170} cy={232} rx={108} ry={22} fill={TONE_LIGHT} />
          <Ellipse cx={170} cy={234} rx={68} ry={13} fill={TONE_DARK} />
          <Ellipse cx={170} cy={235} rx={52} ry={9} fill={BG} opacity={0.7} />
          <Ellipse
            cx={170}
            cy={235}
            rx={32}
            ry={5}
            fill="none"
            stroke={TONE_DARK}
            strokeWidth={1}
          />
        </>
      );

    // 14. «После» — полый бетонный постамент с узкой световой полостью
    case 14:
      return (
        <>
          <Ellipse cx={170} cy={356} rx={94} ry={12} fill={SHADOW_INK} opacity={0.07} />
          <Rect x={106} y={128} width={128} height={220} fill={TONE_MID} />
          <Path d="M106 128 L124 108 L252 108 L234 128 Z" fill={TONE_LIGHT} />
          <Path d="M234 128 L252 108 L252 328 L234 348 Z" fill={TONE_DARK} />
          <Rect x={136} y={136} width={68} height={190} fill={SHADOW_INK} opacity={0.08} />
          <Path d="M136 136 L204 136 L176 232 L136 254 Z" fill={BG} opacity={0.45} />
        </>
      );

    // 15. «Свет» — наклонная стеклянная пластина без рамы
    case 15:
      return (
        <>
          <Ellipse cx={170} cy={356} rx={94} ry={11} fill={SHADOW_INK} opacity={0.06} />
          <Path
            d="M144 86 L236 106 L202 346 L110 326 Z"
            fill={TONE_LIGHT}
            opacity={0.75}
            stroke={TONE_DARK}
            strokeWidth={2}
          />
          <Line
            x1={154}
            y1={108}
            x2={126}
            y2={312}
            stroke="#FBF8F1"
            strokeWidth={3}
            opacity={0.8}
          />
          <Path d="M110 326 L202 346 L184 364 L96 344 Z" fill={SHADOW_INK} opacity={0.05} />
        </>
      );

    // 16. «Конец» — круг из четырёх низких скамей под лампой
    case 16:
    default:
      return (
        <>
          <Path d="M170 46 L86 266 L254 266 Z" fill="#FBF8F1" opacity={0.45} />
          <Circle cx={170} cy={46} r={7} fill={TONE_DARK} />
          <Ellipse cx={170} cy={272} rx={96} ry={46} fill="none" stroke={TONE_DARK} strokeWidth={1.2} />
          <Rect x={134} y={208} width={72} height={16} rx={3} fill={TONE_MID} />
          <Rect x={134} y={316} width={72} height={16} rx={3} fill={TONE_DARK} />
          <Rect x={74} y={248} width={18} height={48} rx={3} fill={TONE_MID} />
          <Rect x={248} y={248} width={18} height={48} rx={3} fill={TONE_MID} />
          <Circle cx={170} cy={272} r={18} fill={SHADOW_INK} opacity={0.04} />
        </>
      );
  }
}

export function WorkSilhouette({
  workNumber,
  aspectRatio = 4 / 5,
  width,
  height,
  borderRadius = 18,
}: WorkSilhouetteProps) {
  const sizeStyle =
    width !== undefined && height !== undefined
      ? { width, height }
      : width !== undefined
        ? { width, aspectRatio }
        : height !== undefined
          ? { height, aspectRatio }
          : { width: '100%' as const, aspectRatio };

  return (
    <View
      style={[styles.box, sizeStyle, { borderRadius }]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 340 425"
        preserveAspectRatio="xMidYMid slice"
      >
        <Rect width={340} height={425} fill={BG} />
        {renderComposition(workNumber)}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    overflow: 'hidden',
    backgroundColor: BG,
  },
});
