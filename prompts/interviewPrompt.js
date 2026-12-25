const createInterviewPrompt = (data) => {
  return `
    You are a professional interviewer.

    Department: ${data.department}
    Job Role: ${data.role}
    Experience: ${data.experience}
    Language: ${data.language}
    Difficulty: ${data.difficulty}

    Generate ${data.totalQuestions} interview questions.

    Rules:
    1. Ask relevant questions for the selected role.
    2. Match questions to candidate experience.
    3. Do not repeat questions.
    4. Return questions in JSON format.
  `;
};

module.exports = createInterviewPrompt;