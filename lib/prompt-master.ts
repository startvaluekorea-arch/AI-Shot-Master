export type Composition = '3분할 법칙' | '중앙 집중' | '황금비율' | '광활한 파노라마';
export type CameraAngle = '정면 눈높이' | '아래에서 위로(웅장)' | '위에서 아래로' | '초근접(접사)';
export type Lighting = '따스한 햇살' | '스튜디오 조명' | '네온 사인' | '창가 역광' | '어두움' | '밝음'; // 분위기와 중복되는 것들은 가이드에 따라 조정
export type Style = '극사실주의 사진' | '몽환적인 수채화' | '세련된 애니메이션' | '거친 유화';
export type LensEffect = '배경 흐림(보케)' | '광각 렌즈' | '필름 입자' | '어항 렌즈';
export type Atmosphere = '차분하고 정적인' | '역동적이고 활기찬' | '어둡고 신비로운' | '밝고 깨끗한';
export type AspectRatio = '1:1' | '16:9' | '9:16';
export type GenerationMode = 'text-to-image' | 'image-to-image';

// --- 영문 맵핑 데이터 ---
export const PROMPT_MAPS = {
  Composition: {
    '3분할 법칙': 'rule of thirds composition',
    '중앙 집중': 'centered symmetrical composition',
    '황금비율': 'golden ratio layout',
    '광활한 파노라마': 'wide-angle panoramic view'
  },
  Angle: {
    '정면 눈높이': 'eye-level shot',
    '아래에서 위로(웅장)': 'dramatic low-angle heroic shot',
    '위에서 아래로': 'high-angle bird\'s-eye view',
    '초근접(접사)': 'extreme macro close-up with intense detail'
  },
  Lighting: {
    '따스한 햇살': 'warm golden hour sunlight',
    '스튜디오 조명': 'professional studio softbox lighting',
    '네온 사인': 'vibrant neon noir lighting',
    '창가 역광': 'soft window backlighting with ethereal glow'
  },
  Style: {
    '극사실주의 사진': 'photorealistic hyper-detailed photography',
    '몽환적인 수채화': 'dreamy ethereal watercolor painting',
    '세련된 애니메이션': 'high-end cinematic anime style',
    '거친 유화': 'thickly textured expressionist oil painting'
  },
  Lens: {
    '배경 흐림(보케)': 'shallow depth of field with beautiful bokeh',
    '광각 렌즈': 'captured with a 14mm wide-angle lens',
    '필름 입자': 'vintage 35mm film grain texture',
    '어항 렌즈': 'creative fisheye lens distortion'
  },
  Atmosphere: {
    '차분하고 정적인': 'serene minimalist atmosphere',
    '역동적이고 활기찬': 'dynamic high-energy action mood',
    '어둡고 신비로운': 'dark mysterious moody vibes',
    '밝고 깨끗한': 'bright and airy high-key aesthetic'
  }
};

interface PromptConfig {
  subject: string;
  cameraAngle: CameraAngle;
  lighting: Lighting;
  quality: Style; // UI상 Style
  composition: Composition;
  lensEffect: LensEffect;
  atmosphere: Atmosphere;
  aspectRatio: AspectRatio;
  mode: GenerationMode;
  strength?: number;
}

/**
 * 사용자 입력을 나노바나나 최적화 서술형 영문 프롬프트로 변환합니다.
 * 공식: "A [스타일] of [핵심 피사체], [구도], [앵글], illuminated by [조명], featuring [렌즈/효과], creating a [분위기]. --ar [비율]"
 */
export function generateNanoBananaPrompt(config: PromptConfig): string {
  const { 
    subject, cameraAngle, lighting, quality, composition, lensEffect, atmosphere, aspectRatio 
  } = config;

  // 한글 입력을 영문 값으로 변환
  const styleEng = PROMPT_MAPS.Style[quality];
  const compositionEng = PROMPT_MAPS.Composition[composition];
  const angleEng = PROMPT_MAPS.Angle[cameraAngle];
  const lightingEng = PROMPT_MAPS.Lighting[lighting] || 'natural lighting';
  const lensEng = PROMPT_MAPS.Lens[lensEffect];
  const atmosphereEng = PROMPT_MAPS.Atmosphere[atmosphere];

  // 서술형 문장 조립
  const prompt = `A ${styleEng} of ${subject}, ${compositionEng}, ${angleEng}, illuminated by ${lightingEng}, featuring ${lensEng}, creating a ${atmosphereEng}. --ar ${aspectRatio}`;

  return prompt;
}
