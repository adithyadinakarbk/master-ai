import type { SubjectTemplate } from "../types.ts";

export const AI_ML_TEMPLATE: SubjectTemplate = {
  key: "ai-ml",
  title: "AI & Machine Learning",
  subtitle: "Supervised Learning, Neural Networks, Transformers & Generative AI",
  badge: "New Track • 3 Topics",
  accentColor: "cyan",
  iconName: "Sparkles",
  defaultGoal: "Master core machine learning algorithms, neural network optimization, and modern LLM architectures.",
  recommendedExamId: "exam-ai-ml",
  chapters: [
    {
      id: "aiml-ch-1",
      title: "Statistical & Deep Learning Foundations",
      description: "Gradient optimization, neural architectures, attention, and evaluation.",
      order: 1,
    },
  ],
  topics: [
    {
      id: "aiml-supervised",
      chapterId: "aiml-ch-1",
      title: "Supervised Learning & Gradient Descent",
      summary: "Loss functions, bias-variance tradeoff, regularization, and optimization.",
      estimatedMinutes: 25,
      prerequisites: [],
      objectives: [
        "Explain how gradient descent updates model weights cleanly.",
        "Diagnose underfitting vs overfitting using training and validation curves.",
        "Compare L1 (Lasso) and L2 (Ridge) regularization.",
      ],
      examTags: ["B.Tech AI/ML", "GATE DA", "ML Interviews"],
      lesson: {
        intuition: "Gradient descent walks step-by-step downhill along the loss surface to find weights that minimize prediction error.",
        coreConcepts: [
          "Weight update rule: w_new = w_old − α · ∇L(w), where α is the learning rate.",
          "High bias underfits both train and validation data; high variance overfits training data.",
          "L2 regularization adds λ·Σ(w²) to shrink large weights smoothly.",
        ],
        workedExample: {
          problem: "With weight w = 4.0, gradient ∂L/∂w = 2.5, and learning rate α = 0.2, find w_new.",
          steps: [
            "Compute step size: α · gradient = 0.2 × 2.5 = 0.5.",
            "Subtract from current weight: w_new = 4.0 − 0.5 = 3.5.",
          ],
          answer: "w_new = 3.5",
        },
        realWorldLink: "Every modern foundation model relies on mini-batch Adam/SGD variants of gradient descent.",
        commonMistake: "Evaluating accuracy solely on the training set instead of a held-out validation split.",
        checkQuestion: "What happens if the learning rate α is set too large during gradient descent?",
      },
      questions: [],
      flashcards: [
        {
          id: "fc-aiml-1",
          topicId: "aiml-supervised",
          front: "Bias vs Variance",
          back: "Bias = error from overly simple assumptions (underfitting); Variance = sensitivity to training noise (overfitting).",
          tag: "Optimization",
        },
      ],
    },
    {
      id: "aiml-neural-nets",
      chapterId: "aiml-ch-1",
      title: "Neural Networks & Backpropagation",
      summary: "Activation functions (ReLU, Softmax), chain rule gradients, and batch normalization.",
      estimatedMinutes: 30,
      prerequisites: ["aiml-supervised"],
      objectives: [
        "Explain why non-linear activations prevent multi-layer networks from collapsing to linear maps.",
        "Trace forward pass and chain-rule backpropagation gradients.",
      ],
      examTags: ["B.Tech AI/ML", "Deep Learning"],
      lesson: {
        intuition: "Backpropagation applies the calculus chain rule backward from output loss to assign credit or blame to every weight.",
        coreConcepts: [
          "ReLU(x) = max(0, x) avoids vanishing positive gradients.",
          "Softmax turns logits into a probability distribution summing to 1.",
          "Residual skip connections let gradients flow cleanly across deep layers.",
        ],
        workedExample: {
          problem: "Compute ReLU(−3.2) + ReLU(2.5).",
          steps: [
            "ReLU(−3.2) = max(0, −3.2) = 0.",
            "ReLU(2.5) = max(0, 2.5) = 2.5.",
            "Sum: 0 + 2.5 = 2.5.",
          ],
          answer: "2.5",
        },
        realWorldLink: "Skip connections enabled ResNets and Transformers to scale cleanly to hundreds of layers.",
        commonMistake: "Forgetting to zero accumulated gradients before calling backward() in training loops.",
        checkQuestion: "Why would a 10-layer neural network with no activation functions behave like a 1-layer linear model?",
      },
      questions: [],
      flashcards: [
        {
          id: "fc-aiml-2",
          topicId: "aiml-neural-nets",
          front: "Purpose of Activation Functions",
          back: "Introduces non-linearity so deep layers can approximate arbitrary complex decision boundaries.",
          tag: "Deep Learning",
        },
      ],
    },
    {
      id: "aiml-transformers",
      chapterId: "aiml-ch-1",
      title: "Transformers, Self-Attention & LLMs",
      summary: "Queries/Keys/Values, scaled dot-product attention, tokenization, and RAG grounding.",
      estimatedMinutes: 30,
      prerequisites: ["aiml-neural-nets"],
      objectives: [
        "Explain how Q, K, V matrices compute contextual token relationships in parallel.",
        "Compare RAG grounding against parameter fine-tuning.",
      ],
      examTags: ["Generative AI", "GATE DA", "LLM Systems"],
      lesson: {
        intuition: "Self-attention lets each token directly weigh every other relevant token in context in O(1) sequential depth.",
        coreConcepts: [
          "Attention(Q, K, V) = softmax((Q · Kᵀ) / √d_k) · V.",
          "Scaling by √d_k keeps dot products from saturating softmax gradients.",
          "RAG injects verified up-to-date facts into context without retraining model weights.",
        ],
        workedExample: {
          problem: "If key dimension d_k = 64, what factor scales the Q·Kᵀ attention logits?",
          steps: [
            "Scale by √d_k = √64 = 8.",
            "Divide raw dot products by 8 before applying Softmax.",
          ],
          answer: "1/8 (divide by √64 = 8)",
        },
        realWorldLink: "Modern code assistants, multimodal vision-language models, and search synthesis run on Transformers.",
        commonMistake: "Confusing token-window context length with long-term parametric memory.",
        checkQuestion: "Why does self-attention scale quadratically O(n²) with sequence length n?",
      },
      questions: [],
      flashcards: [
        {
          id: "fc-aiml-3",
          topicId: "aiml-transformers",
          front: "Scaled Dot-Product Attention",
          back: "softmax((Q · Kᵀ) / √d_k) · V weights value vectors by normalized query-key similarity.",
          tag: "LLMs",
        },
      ],
    },
  ],
};
