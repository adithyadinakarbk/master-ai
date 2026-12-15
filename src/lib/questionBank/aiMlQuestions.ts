import type { AssessmentQuestion, QuestionTier } from "../types.ts";
import { buildChoiceQuestion, numericDistractors, TIER_PLAN } from "./helpers.ts";

function genAimlSupervised(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const variant = i % 4;
  if (tier === "foundation") {
    if (variant === 0) {
      const items = [
        {
          prompt: "In gradient descent weight update w_new = w_old - alpha * grad, what is the role of alpha?",
          correct: "Learning rate controlling step magnitude along the negative gradient",
          distractors: [
            "Total number of hidden layers in the network",
            "Regularization exponent applied only during inference",
            "Dimension of the output softmax vector",
          ],
          hint: "Alpha scales how far weights move opposite the slope.",
          explanation: "The learning rate alpha scales the gradient step; too large diverges while too small converges slowly.",
        },
        {
          prompt: "What happens when a regression model has VERY HIGH variance and near-zero training error but poor validation error?",
          correct: "Overfitting — it memorizes training noise rather than generalizing",
          distractors: [
            "Underfitting — the hypothesis space is too restrictive",
            "Perfect Bayes-optimal convergence on unseen data",
            "Vanishing bias due to excessive L2 regularization",
          ],
          hint: "Compare training error vs validation error gap.",
          explanation: "Large train-validation error gaps signal overfitting (high variance).",
        },
        {
          prompt: "Which key advantage distinguishes L1 (Lasso) regularization from L2 (Ridge) regularization?",
          correct: "L1 pushes irrelevant feature weights exactly to zero, yielding sparse feature selection",
          distractors: [
            "L1 always doubles the learning rate per epoch",
            "L2 forces every weight to either +1 or -1 exactly",
            "L1 can only be used on convolutional image models",
          ],
          hint: "Diamond constraint region hits coordinate axes at corners.",
          explanation: "L1 penalty lambda * sum(|w_i|) produces sparse models with zeroed-out weights.",
        },
        {
          prompt: "Which loss function is standard for binary classification with sigmoid probability outputs p in (0, 1)?",
          correct: "Binary Cross-Entropy (Log Loss): -[y log(p) + (1 - y) log(1 - p)]",
          distractors: [
            "Mean Squared Error summed over unnormalized logits without log",
            "L1 weight norm divided by batch size",
            "Cosine similarity subtracted from 10",
          ],
          hint: "Maximum likelihood of a Bernoulli distribution leads to negative log-likelihood.",
          explanation: "Binary cross-entropy penalizes confident wrong predictions logarithmically and gives well-behaved gradients with sigmoid.",
        },
      ];
      const item = items[Math.floor(i / 4) % items.length];
      return buildChoiceQuestion({
        id,
        topicId: "aiml-supervised",
        tier,
        rotateIndex: i,
        prompt: `[Foundation #${i}] ${item.prompt}`,
        correctAnswer: item.correct,
        distractors: item.distractors,
        hint: item.hint,
        explanation: item.explanation,
        misconceptionNote: "Evaluate generalization on held-out validation splits rather than training loss alone.",
      });
    }
    const w0 = (i % 7) + 2;
    const grad = ((i % 4) + 1) * 0.5;
    const lr = 0.2;
    const ans = +(w0 - lr * grad).toFixed(2);
    return buildChoiceQuestion({
      id,
      topicId: "aiml-supervised",
      tier,
      rotateIndex: i,
      prompt: `Starting at weight w = ${w0} with gradient dL/dw = ${grad} and learning rate alpha = ${lr}, what is w_new after 1 gradient descent step?`,
      correctAnswer: `${ans}`,
      distractors: numericDistractors(ans, "", 2),
      hint: "Compute w_new = w - alpha * gradient.",
      explanation: `w_new = ${w0} - (${lr} * ${grad}) = ${ans}.`,
      misconceptionNote: "Always subtract (never add) alpha * gradient when minimizing loss.",
    });
  }

  if (tier === "application") {
    if (variant === 0 || variant === 2) {
      const yTrue = (i % 6) + 3;
      const yPred = yTrue + ((i % 3) + 1);
      const err = yPred - yTrue;
      const sqErr = +(err * err).toFixed(2);
      return buildChoiceQuestion({
        id,
        topicId: "aiml-supervised",
        tier,
        rotateIndex: i,
        prompt: `For a single sample with true target y = ${yTrue} and model prediction y_hat = ${yPred}, what is the squared error (y_hat - y)^2?`,
        correctAnswer: `${sqErr}`,
        distractors: numericDistractors(sqErr, "", 2),
        hint: "Subtract y from y_hat, then square the residual.",
        explanation: `(${yPred} - ${yTrue})^2 = ${err}^2 = ${sqErr}.`,
        misconceptionNote: "MSE squares residuals before averaging; MAE takes absolute value.",
      });
    }
    const w1 = (i % 5) + 1;
    const w2 = (i % 4) + 2;
    const lambda = 0.5;
    const l2Penalty = +(lambda * (w1 * w1 + w2 * w2)).toFixed(2);
    return buildChoiceQuestion({
      id,
      topicId: "aiml-supervised",
      tier,
      rotateIndex: i,
      prompt: `Given weights w1 = ${w1}, w2 = ${w2} and L2 regularization coefficient lambda = ${lambda}, what penalty lambda*(w1^2 + w2^2) is added to the loss?`,
      correctAnswer: `${l2Penalty}`,
      distractors: numericDistractors(l2Penalty, "", 2),
      hint: "Square each weight, sum them, then multiply by lambda.",
      explanation: `${lambda} * (${w1}^2 + ${w2}^2) = ${lambda} * ${w1 * w1 + w2 * w2} = ${l2Penalty}.`,
      misconceptionNote: "Exclude the bias term b from regularization penalties.",
    });
  }

  if (tier === "synthesis") {
    const scenarios = [
      {
        prompt: "In Adam optimizer, why are exponentially weighted moving averages tracked for BOTH m_t (first moment) and v_t (second moment)?",
        correct: "m_t provides momentum smoothing while v_t adapts per-parameter step size inversely to recent squared gradient magnitude",
        distractors: [
          "m_t computes validation accuracy while v_t computes test F1 score",
          "v_t replaces weights directly with uniform random noise",
          "m_t freezes earlier layers after batch 1",
        ],
        hint: "Combines Momentum (mean gradient) + RMSProp (uncentered variance scaling).",
        explanation: "Adam scales each weight step by m_hat / (sqrt(v_hat) + eps), stabilizing sparse or curved loss landscapes.",
      },
      {
        prompt: "Why MUST feature standardization (mean 0, unit variance) be fit ONLY on the training fold before transforming validation/test folds?",
        correct: "Fitting scaler stats on full data leaks validation mean/variance into training preprocessing (data leakage)",
        distractors: [
          "Test samples always have fewer columns than training samples",
          "Standardization turns continuous floats into discrete categorical IDs",
          "Gradient descent only accepts non-negative integers",
        ],
        hint: "Validation distributions must stay completely unseen during fit.",
        explanation: "Computing scaler mu and sigma strictly from X_train prevents optimistic test leakage.",
      },
    ];
    const s = scenarios[i % scenarios.length];
    return buildChoiceQuestion({
      id,
      topicId: "aiml-supervised",
      tier,
      rotateIndex: i,
      prompt: `[Synthesis #${i}] ${s.prompt}`,
      correctAnswer: s.correct,
      distractors: s.distractors,
      hint: s.hint,
      explanation: s.explanation,
      misconceptionNote: "Fit every preprocessing transform strictly on training folds inside cross-validation.",
    });
  }

  // challenge
  const tp = 40 + (i % 5) * 4;
  const fp = 10 + (i % 4) * 2;
  const fn = 12 + (i % 3) * 3;
  const prec = +(tp / (tp + fp)).toFixed(3);
  const rec = +(tp / (tp + fn)).toFixed(3);
  const f1 = +((2 * prec * rec) / (prec + rec)).toFixed(3);
  return buildChoiceQuestion({
    id,
    topicId: "aiml-supervised",
    tier,
    rotateIndex: i,
    prompt: `A binary classifier achieves TP = ${tp}, FP = ${fp}, FN = ${fn}. Compute its approximate F1-score = 2*TP / (2*TP + FP + FN).`,
    correctAnswer: `${f1}`,
    distractors: numericDistractors(f1, "", 3),
    hint: "F1 is the harmonic mean of Precision = TP/(TP+FP) and Recall = TP/(TP+FN).",
    explanation: `Precision = ${prec}, Recall = ${rec} -> F1 = ${f1}.`,
    misconceptionNote: "Do not use arithmetic average of precision and recall; F1 uses the harmonic mean.",
  });
}

function genAimlNeuralNets(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const variant = i % 4;
  if (tier === "foundation") {
    if (variant === 0 || variant === 2) {
      const a = -((i % 5) + 1.5);
      const b = (i % 6) + 1.5;
      const ans = +(Math.max(0, a) + Math.max(0, b)).toFixed(1);
      return buildChoiceQuestion({
        id,
        topicId: "aiml-neural-nets",
        tier,
        rotateIndex: i,
        prompt: `Compute ReLU(${a}) + ReLU(${b}) where ReLU(x) = max(0, x).`,
        correctAnswer: `${ans}`,
        distractors: numericDistractors(ans, "", 1),
        hint: "Negative inputs map cleanly to 0 under ReLU.",
        explanation: `ReLU(${a}) = 0 and ReLU(${b}) = ${b}, so sum = ${ans}.`,
        misconceptionNote: "ReLU outputs 0 for negative values rather than |x|.",
      });
    }
    const items = [
      {
        prompt: "Why do deep neural networks require non-linear activation functions (ReLU, GELU, Sigmoid) between Linear layers?",
        correct: "Without non-linearity, stacked matrix multiplications W2*(W1*x) collapse into a single linear transformation",
        distractors: [
          "Linear layers cannot compute dot products without Softmax",
          "Activations remove the need for backpropagation or gradients",
          "Non-linearities convert float32 weights into binary bits automatically",
        ],
        hint: "Composition of linear maps is strictly linear.",
        explanation: "Non-linearities allow multi-layer perceptrons to serve as universal curved function approximators.",
      },
      {
        prompt: "What numerical property is guaranteed by applying Softmax(z_i) = exp(z_i) / sum_j exp(z_j) to k class logits?",
        correct: "Every output lies in (0, 1) and all k probabilities sum strictly to 1.0",
        distractors: [
          "Exactly half of the classes become negative",
          "Outputs always equal integer class indices",
          "Gradients are strictly capped at 0",
        ],
        hint: "Exponentiation makes terms positive and division normalizes total mass.",
        explanation: "Softmax turns raw unbounded logits into a normalized categorical probability distribution.",
      },
    ];
    const item = items[i % items.length];
    return buildChoiceQuestion({
      id,
      topicId: "aiml-neural-nets",
      tier,
      rotateIndex: i,
      prompt: `[Foundation #${i}] ${item.prompt}`,
      correctAnswer: item.correct,
      distractors: item.distractors,
      hint: item.hint,
      explanation: item.explanation,
      misconceptionNote: "Linear hidden layers without activation collapse to rank-limited regression.",
    });
  }

  if (tier === "application") {
    const inFeat = (i % 5) * 32 + 64;
    const outFeat = (i % 4) * 16 + 32;
    const params = inFeat * outFeat + outFeat;
    return buildChoiceQuestion({
      id,
      topicId: "aiml-neural-nets",
      tier,
      rotateIndex: i,
      prompt: `How many learnable parameters (weights + biases) exist in a fully connected Dense layer mapping ${inFeat} inputs to ${outFeat} outputs?`,
      correctAnswer: `${params.toLocaleString()}`,
      distractors: [
        `${(inFeat * outFeat).toLocaleString()}`,
        `${(inFeat + outFeat).toLocaleString()}`,
        `${(inFeat * outFeat + inFeat).toLocaleString()}`,
      ],
      hint: "Count W matrix entries (in * out) plus 1 bias per output neuron.",
      explanation: `${inFeat} * ${outFeat} weights + ${outFeat} biases = ${params.toLocaleString()} total parameters.`,
      misconceptionNote: "Biases match the output neuron count, not the input dimension.",
    });
  }

  if (tier === "synthesis") {
    const wIn = 28 + (i % 3) * 4;
    const kSize = 3;
    const stride = (i % 2) + 1;
    const outDim = Math.floor((wIn - kSize) / stride) + 1;
    return buildChoiceQuestion({
      id,
      topicId: "aiml-neural-nets",
      tier,
      rotateIndex: i,
      prompt: `A 2D convolution without padding (P = 0) takes a ${wIn}x${wIn} feature map using kernel K = ${kSize}x${kSize} and stride S = ${stride}. What is the spatial output size?`,
      correctAnswer: `${outDim}x${outDim}`,
      distractors: [
        `${outDim + 2}x${outDim + 2}`,
        `${Math.max(1, outDim - 2)}x${Math.max(1, outDim - 2)}`,
        `${wIn}x${wIn}`,
      ],
      hint: "Use floor((W - K + 2P) / S) + 1.",
      explanation: `floor((${wIn} - ${kSize}) / ${stride}) + 1 = ${outDim} -> ${outDim}x${outDim}.`,
      misconceptionNote: "Remember to add +1 to floor((W - K + 2P)/S).",
    });
  }

  // challenge
  const scenarios = [
    {
      prompt: "Why do Residual Skip Connections y = F(x) + x resolve gradient vanishing in 100-layer deep architectures?",
      correct: "By chain rule dy/dx = dF/dx + I, the identity term I ensures an unimpeded gradient highway directly backward",
      distractors: [
        "They replace floating-point multiplication with XOR bit shifts",
        "They delete earlier weights once epoch 1 ends",
        "They double dropout rate inside BatchNorm layers",
      ],
      hint: "Differentiate x + F(x) with respect to x.",
      explanation: "Because d(x + F(x))/dx = I + dF/dx, gradients do not multiply strictly through shrinking <1 weights across depth.",
    },
    {
      prompt: "In PyTorch/Autograd, what happens when Dropout is accidentally left in train() mode instead of eval() during test inference?",
      correct: "Random neurons are still dropped and predictions become stochastic and miscalibrated",
      distractors: [
        "Model weights permanently convert to int8",
        "Gradient updates execute on test labels",
        "BatchNorm freezes GPU memory allocation cleanly",
      ],
      hint: "Dropout masks activations randomly during training; inference uses the deterministic scaled network.",
      explanation: "model.eval() disables random Dropout masking and uses running BatchNorm population statistics.",
    },
  ];
  const s = scenarios[i % scenarios.length];
  return buildChoiceQuestion({
    id,
    topicId: "aiml-neural-nets",
    tier,
    rotateIndex: i,
    prompt: `[Challenge #${i}] ${s.prompt}`,
    correctAnswer: s.correct,
    distractors: s.distractors,
    hint: s.hint,
    explanation: s.explanation,
    misconceptionNote: "Always inspect gradient flow and eval() vs train() normalization modes.",
  });
}

function genAimlTransformers(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  if (tier === "foundation") {
    const dk = [16, 36, 64, 144, 256][i % 5];
    const root = Math.sqrt(dk);
    return buildChoiceQuestion({
      id,
      topicId: "aiml-transformers",
      tier,
      rotateIndex: i,
      prompt: `In Scaled Dot-Product Attention softmax((Q*K^T) / sqrt(d_k)) * V, if head key dimension d_k = ${dk}, by what denominator are raw Q*K^T logits scaled?`,
      correctAnswer: `${root}`,
      distractors: numericDistractors(root, "", 0),
      hint: `Compute sqrt(${dk}).`,
      explanation: `Dividing logits by sqrt(${dk}) = ${root} keeps dot-product variance near 1 so Softmax gradients avoid saturation.`,
      misconceptionNote: "Scale by sqrt(d_k), NOT d_k directly.",
    });
  }

  if (tier === "application") {
    const dModel = [512, 768, 1024][i % 3];
    const heads = [8, 12, 16][i % 3];
    const dHead = dModel / heads;
    return buildChoiceQuestion({
      id,
      topicId: "aiml-transformers",
      tier,
      rotateIndex: i,
      prompt: `A Transformer has hidden dimension d_model = ${dModel} split evenly across ${heads} attention heads. What is each head's dimension d_k = d_v?`,
      correctAnswer: `${dHead}`,
      distractors: numericDistractors(dHead, "", 0),
      hint: "Divide d_model by the number of heads.",
      explanation: `${dModel} / ${heads} = ${dHead} dimensions per attention head.`,
      misconceptionNote: "Multi-head attention partitions d_model across heads rather than multiplying compute by h^2.",
    });
  }

  if (tier === "synthesis") {
    const items = [
      {
        prompt: "Why do Decoder-only causal LLMs apply an upper-triangular -infinity attention mask before Softmax during training?",
        correct: "To forbid token t from attending to future tokens > t (exp(-inf) = 0 after Softmax), preserving autoregressive causality",
        distractors: [
          "To convert token IDs into ASCII characters",
          "To force all attention weights equal to 1/n uniformly",
          "To eliminate positional encodings completely",
        ],
        hint: "Autoregressive prediction of token t+1 cannot peek at token t+1 in the same forward pass.",
        explanation: "Setting future upper-triangle scores to -infinity zeros out their Softmax weights cleanly.",
      },
      {
        prompt: "Compare Retrieval-Augmented Generation (RAG) vs Fine-Tuning for grounding an AI tutor on rapidly updating course syllabi:",
        correct: "RAG retrieves live external document chunks at inference with source citations, avoiding stale memorization or costly retraining",
        distractors: [
          "Fine-tuning updates facts in real time without changing any weights",
          "RAG deletes half of the Transformer weights per query",
          "RAG removes the token context window limit altogether",
        ],
        hint: "RAG swaps parametric memorization for non-parametric retrieval.",
        explanation: "RAG grounds responses in retrieved authoritative notes while fine-tuning adapts output style/format.",
      },
    ];
    const s = items[i % items.length];
    return buildChoiceQuestion({
      id,
      topicId: "aiml-transformers",
      tier,
      rotateIndex: i,
      prompt: `[Synthesis #${i}] ${s.prompt}`,
      correctAnswer: s.correct,
      distractors: s.distractors,
      hint: s.hint,
      explanation: s.explanation,
      misconceptionNote: "Distinguish KV-cache inference reuse from causal masking during parallel training.",
    });
  }

  // challenge: LoRA parameter budget calculation
  const d = [512, 768, 1024][i % 3];
  const r = [4, 8, 16][i % 3];
  const loraParams = 2 * d * r;
  return buildChoiceQuestion({
    id,
    topicId: "aiml-transformers",
    tier,
    rotateIndex: i,
    prompt: `LoRA factorizes weight update Delta_W = B * A on a square ${d}x${d} linear layer using rank r = ${r} (B is ${d}x${r}, A is ${r}x${d}). How many trainable LoRA parameters are added?`,
    correctAnswer: `${loraParams.toLocaleString()}`,
    distractors: [
      `${(d * d).toLocaleString()}`,
      `${(d * r).toLocaleString()}`,
      `${(4 * d * r).toLocaleString()}`,
    ],
    hint: "Sum parameters in matrix A (r*d) and matrix B (d*r) = 2*d*r.",
    explanation: `LoRA adds d*r + r*d = 2 * ${d} * ${r} = ${loraParams.toLocaleString()} trainable weights instead of ${(d * d).toLocaleString()}.`,
    misconceptionNote: "LoRA freezes base W and optimizes only the two low-rank adapter factors A and B.",
  });
}

function genAimlTreesEval(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  if (tier === "foundation") {
    const p1 = [0.5, 0.2, 0.4, 0.1][i % 4];
    const p2 = +(1 - p1).toFixed(2);
    const gini = +(1 - (p1 * p1 + p2 * p2)).toFixed(3);
    return buildChoiceQuestion({
      id,
      topicId: "aiml-trees-eval",
      tier,
      rotateIndex: i,
      prompt: `A decision tree node contains binary class proportions p = ${p1} and (1 - p) = ${p2}. Compute its Gini impurity G = 1 - (p1^2 + p2^2).`,
      correctAnswer: `${gini}`,
      distractors: numericDistractors(gini, "", 3),
      hint: `Square ${p1} and ${p2}, sum them, and subtract from 1.`,
      explanation: `Gini = 1 - (${(p1 * p1).toFixed(3)} + ${(p2 * p2).toFixed(3)}) = ${gini}.`,
      misconceptionNote: "Pure nodes have Gini = 0; balanced 50/50 binary nodes have maximum Gini = 0.5.",
    });
  }

  if (tier === "application") {
    const tp = 30 + (i % 5) * 5;
    const fp = 10 + (i % 3) * 5;
    const precPct = +((tp / (tp + fp)) * 100).toFixed(1);
    return buildChoiceQuestion({
      id,
      topicId: "aiml-trees-eval",
      tier,
      rotateIndex: i,
      prompt: `A spam classifier predicts ${tp + fp} emails as spam, of which TP = ${tp} are truly spam (FP = ${fp}). What is its Precision (%)?`,
      correctAnswer: `${precPct}%`,
      distractors: numericDistractors(precPct, "%", 1),
      hint: "Precision = TP / (TP + FP) * 100%.",
      explanation: `Precision = ${tp} / (${tp} + ${fp}) * 100 = ${precPct}%.`,
      misconceptionNote: "Precision divides by predicted positives (TP+FP), whereas Recall divides by actual positives (TP+FN).",
    });
  }

  if (tier === "synthesis") {
    const items = [
      {
        prompt: "How does Gradient Boosting (e.g. XGBoost) fundamentally differ from Random Forest bagging?",
        correct: "Boosting trains trees sequentially so each new tree predicts the prior ensemble's residual errors (reducing bias), whereas Bagging averages independent trees (reducing variance)",
        distractors: [
          "Random Forest trains trees sequentially to fit residuals while Boosting runs trees completely independently",
          "Boosting drops all features except 1 constant column",
          "Bagging requires backpropagation through hidden layers",
        ],
        hint: "Sequential residual correction (bias reduction) vs parallel bootstrap averaging (variance reduction).",
        explanation: "Bagging reduces variance via parallel bootstrap trees; Gradient Boosting sequentially corrects prior mistakes to lower bias.",
      },
      {
        prompt: "Why is Accuracy a misleading metric when classifying a 99% negative vs 1% positive fraud dataset?",
        correct: "A trivial dummy classifier always predicting Negative achieves 99% accuracy with 0% fraud Recall; PR-AUC / F1 / ROC-AUC must be evaluated",
        distractors: [
          "Accuracy cannot be calculated on binary labels",
          "99% accuracy mathematically guarantees zero false negatives",
          "Confusion matrices only work on balanced 50/50 datasets",
        ],
        hint: "Consider what an all-zero baseline achieves on 99:1 class imbalance.",
        explanation: "High accuracy on imbalanced classes hides complete failure on the rare positive class.",
      },
    ];
    const s = items[i % items.length];
    return buildChoiceQuestion({
      id,
      topicId: "aiml-trees-eval",
      tier,
      rotateIndex: i,
      prompt: `[Synthesis #${i}] ${s.prompt}`,
      correctAnswer: s.correct,
      distractors: s.distractors,
      hint: s.hint,
      explanation: s.explanation,
      misconceptionNote: "Match ensemble algorithm and metric choice to bias/variance profile and class balance.",
    });
  }

  // challenge: PCA variance captured
  const l1 = 6 + (i % 4);
  const l2 = 2 + (i % 3);
  const total = 10 + (i % 2) * 2;
  const explained = +(((l1 + l2) / total) * 100).toFixed(1);
  return buildChoiceQuestion({
    id,
    topicId: "aiml-trees-eval",
    tier,
    rotateIndex: i,
    prompt: `PCA eigenvalues of a covariance matrix sum to ${total.toFixed(1)}, with top two eigenvalues lambda1 = ${l1}, lambda2 = ${l2}. What percentage of total variance do PC1 + PC2 retain?`,
    correctAnswer: `${explained}%`,
    distractors: numericDistractors(explained, "%", 1),
    hint: "Compute (lambda1 + lambda2) / sum(all lambda) * 100%.",
    explanation: `(${l1} + ${l2}) / ${total} * 100 = ${explained}% of variance explained.`,
    misconceptionNote: "PCA eigenvectors must come from centered (standardized) data before taking top eigenvalues.",
  });
}

export function generateAiMlQuestions(topicId: string): AssessmentQuestion[] {
  const out: AssessmentQuestion[] = [];
  let seq = 0;

  for (const { tier, count } of TIER_PLAN) {
    for (let k = 0; k < count; k++) {
      seq += 1;
      const id = `${topicId}-${tier}-${k + 1}`;
      if (topicId === "aiml-supervised") {
        out.push(genAimlSupervised(tier, seq, id));
      } else if (topicId === "aiml-neural-nets") {
        out.push(genAimlNeuralNets(tier, seq, id));
      } else if (topicId === "aiml-transformers") {
        out.push(genAimlTransformers(tier, seq, id));
      } else {
        out.push(genAimlTreesEval(tier, seq, id));
      }
    }
  }
  return out;
}
