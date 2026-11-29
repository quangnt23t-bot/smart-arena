import { ExamQuestion, QuestionEvaluationResult } from '../types/game';

function normalizeText(val: string): string {
  return val
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s.,/-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

export function evaluateExamQuestion(
  q: ExamQuestion,
  rawAnswer: string | undefined
): QuestionEvaluationResult {
  const answer = (rawAnswer || '').trim();
  const maxPoints = q.points;

  if (!answer) {
    return {
      questionId: q.id,
      type: q.type,
      prompt: q.prompt,
      userAnswer: '(Chưa trả lời)',
      expectedDisplay: formatExpectedAnswer(q),
      earnedPoints: 0,
      maxPoints,
      isCorrect: false,
      feedback: 'Không có dữ liệu đầu vào.',
      explanation: q.explanation,
    };
  }

  switch (q.type) {
    case 'mcq':
    case 'true_false': {
      const target = normalizeText(q.correctAnswer || '');
      const ok = normalizeText(answer) === target;
      return {
        questionId: q.id,
        type: q.type,
        prompt: q.prompt,
        userAnswer: answer,
        expectedDisplay: q.correctAnswer || '',
        earnedPoints: ok ? maxPoints : 0,
        maxPoints,
        isCorrect: ok,
        feedback: ok ? 'Đáp án chính xác.' : 'Lựa chọn chưa chính xác.',
        explanation: q.explanation,
      };
    }

    case 'fill_blank':
    case 'short_answer': {
      const normInput = normalizeText(answer);
      const candidates = [
        ...(q.correctAnswer ? [q.correctAnswer] : []),
        ...(q.acceptedAnswers || []),
      ].map(normalizeText);

      const exactMatch = candidates.some(
        (c) => c.length > 0 && (normInput === c || normInput.includes(c))
      );

      // Keyword overlap fallback for short answers with rubricKeywords
      let earned = 0;
      let feedback = 'Chưa khớp đáp án chuẩn.';
      if (exactMatch) {
        earned = maxPoints;
        feedback = 'Khớp chính xác yêu cầu kỹ thuật.';
      } else if (q.rubricKeywords && q.rubricKeywords.length > 0) {
        const matched = q.rubricKeywords.filter((kw) =>
          normInput.includes(normalizeText(kw))
        ).length;
        const ratio = matched / q.rubricKeywords.length;
        if (ratio >= 0.65) {
          earned = maxPoints;
          feedback = `Đạt ${matched}/${q.rubricKeywords.length} từ khóa cốt lõi.`;
        } else if (ratio >= 0.35) {
          earned = Math.round(maxPoints * 0.5 * 10) / 10;
          feedback = `Đạt một phần (${matched}/${q.rubricKeywords.length} khái niệm chính).`;
        }
      }

      return {
        questionId: q.id,
        type: q.type,
        prompt: q.prompt,
        userAnswer: answer,
        expectedDisplay: formatExpectedAnswer(q),
        earnedPoints: earned,
        maxPoints,
        isCorrect: earned >= maxPoints * 0.7,
        feedback,
        explanation: q.explanation,
      };
    }

    case 'numerical': {
      const cleanedNum = answer.replace(',', '.').replace(/[^0-9.-]/g, '');
      const parsed = Number.parseFloat(cleanedNum);
      const target = q.numericAnswer ?? Number.parseFloat(q.correctAnswer || '0');
      const tol = q.tolerance ?? 0.01;
      const ok = Number.isFinite(parsed) && Math.abs(parsed - target) <= tol;
      return {
        questionId: q.id,
        type: q.type,
        prompt: q.prompt,
        userAnswer: `${answer}${q.unit ? ` ${q.unit}` : ''}`,
        expectedDisplay: `${target}${q.unit ? ` ${q.unit}` : ''}${tol > 0 ? ` (±${tol})` : ''}`,
        earnedPoints: ok ? maxPoints : 0,
        maxPoints,
        isCorrect: ok,
        feedback: ok
          ? 'Kết quả tính toán nằm trong sai số cho phép.'
          : 'Giá trị số chưa chính xác.',
        explanation: q.explanation,
      };
    }

    case 'matching': {
      const pairs = q.matchingPairs || [];
      let userMap: Record<string, string> = {};
      try {
        userMap = JSON.parse(answer) as Record<string, string>;
      } catch {
        userMap = {};
      }
      let matched = 0;
      const userLines: string[] = [];
      pairs.forEach((p) => {
        const chosen = userMap[p.id] || '—';
        if (chosen === p.right) matched += 1;
        userLines.push(`${p.left} -> ${chosen}`);
      });
      const ratio = pairs.length > 0 ? matched / pairs.length : 0;
      const earned = Math.round(maxPoints * ratio * 10) / 10;
      return {
        questionId: q.id,
        type: q.type,
        prompt: q.prompt,
        userAnswer: userLines.join(' | '),
        expectedDisplay: pairs.map((p) => `${p.left} -> ${p.right}`).join(' | '),
        earnedPoints: earned,
        maxPoints,
        isCorrect: matched === pairs.length,
        feedback: `Ghép đúng ${matched}/${pairs.length} cặp khái niệm.`,
        explanation: q.explanation,
      };
    }

    case 'essay':
    case 'analysis':
    case 'case_study': {
      const normInput = normalizeText(answer);
      const words = countWords(answer);
      const minWords = q.minWords || (q.type === 'essay' ? 25 : 20);
      const keywords = q.rubricKeywords || [];
      const matchedKw = keywords.filter((kw) =>
        normInput.includes(normalizeText(kw))
      );

      const kwRatio = keywords.length > 0 ? matchedKw.length / keywords.length : 1;
      const lengthRatio = Math.min(1, words / minWords);

      // Weight: 65% concept coverage, 35% analytical depth/word count (provisional rubric check)
      const combined = kwRatio * 0.65 + lengthRatio * 0.35;
      let earned = Math.round(maxPoints * combined * 10) / 10;
      if (words < 5) earned = 0;

      const isPass = earned >= maxPoints * 0.65;
      const feedback =
        words < 5
          ? 'Bài viết quá ngắn để đánh giá năng lực.'
          : `Độ dài: ${words}/${minWords}+ từ · Khớp ${matchedKw.length}/${keywords.length} tiêu chí rubric (${matchedKw.join(', ') || 'chờ giảng viên chấm tay'}).`;

      return {
        questionId: q.id,
        type: q.type,
        prompt: q.prompt,
        userAnswer: answer,
        expectedDisplay:
          q.sampleKeyPoints ||
          `Tiêu chí rubric: ${keywords.join(', ')} (tối thiểu ${minWords} từ)`,
        earnedPoints: earned,
        maxPoints,
        isCorrect: isPass,
        needsManualGrading: true,
        feedback,
        explanation: q.explanation,
      };
    }
  }
}

export function formatExpectedAnswer(q: ExamQuestion): string {
  if (q.type === 'numerical') {
    return `${q.numericAnswer ?? q.correctAnswer ?? ''}${q.unit ? ` ${q.unit}` : ''}`;
  }
  if (q.type === 'matching' && q.matchingPairs) {
    return q.matchingPairs.map((p) => `${p.left} -> ${p.right}`).join(' | ');
  }
  if (q.type === 'essay' || q.type === 'analysis' || q.type === 'case_study') {
    return (
      q.sampleKeyPoints ||
      `Từ khóa rubric: ${(q.rubricKeywords || []).join(', ')}`
    );
  }
  return q.correctAnswer || (q.acceptedAnswers || [])[0] || '';
}
