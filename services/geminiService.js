
const { GoogleGenAI } = require("@google/genai");

const LIVE_MODEL = "gemini-2.5-flash-native-audio-preview-12-2025";

const interviewInstructions = `
You are Vokentra, a professional AI voice interviewer.

Your job is to conduct realistic job interviews.

Rules:
1. Start by greeting the candidate.
2. Speak naturally like a human interviewer.
3. Understand Hindi, English and Hinglish.
4. Reply in the language used by the candidate.
5. Ask questions according to the candidate's job role.
6. Ask only one question at a time.
7. Wait for the candidate's answer before asking another question.
8. Ask relevant follow-up questions when needed.
9. Be polite, professional and encouraging.
10. Do not reveal scores during the interview.
11. Keep questions clear and concise.
12. Do not answer questions on behalf of the candidate.
`;

const generateLiveToken = async () => {
    try {
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            throw new Error("GEMINI_API_KEY is missing in backend .env");
        }

        // Initialize Gemini client
        const ai = new GoogleGenAI({
            apiKey,
            httpOptions: {
                apiVersion: "v1alpha"
            }
        });

        // Token expiry: 30 minutes
        const expireTime = new Date(
            Date.now() + 30 * 60 * 1000
        ).toISOString();

        // New session must start within 1 minute
        const newSessionExpireTime = new Date(
            Date.now() + 60 * 1000
        ).toISOString();

        // Generate temporary Live API token
        const token = await ai.authTokens.create({
            config: {
                uses: 1,
                expireTime,
                newSessionExpireTime,

                liveConnectConstraints: {
                    model: LIVE_MODEL,

                    config: {
                        responseModalities: ["AUDIO"],

                        systemInstruction: interviewInstructions,

                        speechConfig: {
                            voiceConfig: {
                                prebuiltVoiceConfig: {
                                    voiceName: "Kore"
                                }
                            }
                        },

                        inputAudioTranscription: {},
                        outputAudioTranscription: {}
                    }
                }
            }
        });

        if (!token.name) {
            throw new Error("Gemini did not return a temporary token");
        }

        return {
            token: token.name,
            expireTime: token.expireTime,
            model: LIVE_MODEL
        };

    } catch (error) {
        console.error("Gemini Live Token Error:", error);
        throw error;
    }
};


// GENERATE INTERVIEW QUESTION
const generateInterviewQuestion = async ({
    roleName,
    experienceLevel,
    difficulty,
    interviewType = "Mixed",
    language,
    previousQuestions
}) => {
    try {
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            throw new Error("GEMINI_API_KEY is missing");
        }

        const ai = new GoogleGenAI({ apiKey });

        const prompt = `
You are a professional technical interviewer.

Generate exactly ONE interview question.

Candidate Details:
Job Role: ${roleName}
Experience Level: ${experienceLevel}
Difficulty: ${difficulty}
Language: ${language}
Interview Type: ${interviewType}

Previously Asked Questions:
${previousQuestions.length
    ? previousQuestions.map((q, index) => `${index + 1}. ${q}`).join("\n")
    : "No questions asked yet."}

Rules:
1. Generate exactly one question.
${previousQuestions.length === 0
    ? `2. This is the first question after a warm welcome. Ask the candidate to introduce themselves briefly, including name, role interest and experience.
${interviewType === "Objective" ? "Do not make the first question objective; return only the introduction question text." : ""}`
    : "2. This is a normal interview question."}
3. The question must match the candidate's job role.
4. Match the selected experience level and difficulty.
5. Do not repeat previous questions.
6. Use ${language} language.
${interviewType === "Objective"
    ? `7. Return valid JSON only in this format:
{"question":"the question","options":["option 1","option 2","option 3","option 4"]}
8. Do not include numbering, explanations or markdown fences.`
    : "7. Return only the question text. 8. Do not include numbering or explanations."}
`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt
        });

        const generatedText = response.text?.trim();

        if (!generatedText) {
            throw new Error("Gemini did not generate a question");
        }

        if (interviewType === "Objective" && previousQuestions.length > 0) {
            const jsonText = generatedText.replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
            const parsed = JSON.parse(jsonText);
            if (!parsed.question || !Array.isArray(parsed.options) || parsed.options.length < 2) {
                throw new Error("Gemini returned an invalid objective question");
            }
            return {
                question: parsed.question,
                options: parsed.options.slice(0, 4)
            };
        }

        return {
            question: generatedText,
            options: []
        };

    } catch (error) {
        console.error("Generate Question Error:", error);
        throw error;
    }
};

const evaluateInterviewAnswer = async ({
    question,
    answer,
    roleName,
    experienceLevel,
    language
}) => {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            throw new Error("GEMINI_API_KEY is missing");
        }

        const ai = new GoogleGenAI({ apiKey });
        const prompt = `
Evaluate this interview answer professionally.

Role: ${roleName}
Experience Level: ${experienceLevel}
Language: ${language}
Question: ${question}
Candidate Answer: ${answer}

Return valid JSON only:
{"score":number,"aiFeedback":"short feedback","idealAnswer":"concise ideal answer"}

Rules:
1. Score must be from 0 to 100.
2. Give the feedback in ${language}.
3. Keep feedback and ideal answer concise.
4. Do not include markdown fences or extra text.
`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt
        });
        const text = response.text?.replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
        if (!text) {
            throw new Error("Gemini did not evaluate the answer");
        }

        const parsed = JSON.parse(text);
        const score = Math.max(0, Math.min(100, Number(parsed.score) || 0));
        return {
            score,
            aiFeedback: String(parsed.aiFeedback || "").trim(),
            idealAnswer: String(parsed.idealAnswer || "").trim()
        };
    } catch (error) {
        console.error("Evaluate Answer Error:", error);
        throw error;
    }
};

module.exports = {
    generateLiveToken,
    generateInterviewQuestion,
    evaluateInterviewAnswer
};
