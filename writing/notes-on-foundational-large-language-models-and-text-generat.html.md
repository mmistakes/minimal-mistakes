# Notes on Foundational Large Language Models and Text Generation

Nov 2024

Notes from Google's [Foundational Large Language Models & Text Generation](https://www.kaggle.com/whitepaper-foundational-llm-and-text-generation) white paper (part of the Kaggle/Google deep dive LLM course).

### Fine-tuning methods

1. **Supervised fine-tuning**
   - Give an LLM a crash course designed for a specific task. E.g. to make it a whiz at summarizing research papers, train it on papers and their summaries.
2. **Reinforcement learning from human feedback (RLHF)**
   - Use human feedback to train a reward model (a judge that tells whether an LLM response is good or bad).
3. **Parameter-efficient fine-tuning (PEFT)**
   - Tackles a real-world problem: instead of retraining the whole model, retrain only special modules of it.

### Prompt engineering

How do we talk to the LLM? We give it a clear recipe. The way we phrase our prompts can make a world of difference.

- **Zero-shot:** give it a task and ask for a response.
- **Few-shot:** give it a few examples.
- **Chain of thought:** tell it to do the task step by step.

### Sampling techniques

These control how the LLM picks the next word, and its style.

- **Greedy search**
- **Random sampling:** throws in some unpredictability
- **Temperature sampling:** balances predictability and creativity

### Inference optimization: making inference better

- **Quantization:** streamlines the model's internal calculations (lower-precision numbers, or “shorthands”)
- **Distillation:** trains a smaller, faster “student” model that mimics the “teacher” model
- **Output-preserving methods:** guarantee that the model's performance remains unchanged
  - **Prefix caching:** important for chatbots and other cases that need to save previous answers
  - **Speculative decoding:** like having a team of assistants working in parallel

### Most exciting applications

1. Code generation
2. Machine translation
3. Creative content generation
4. Reasoning about abstract math problems
5. Translating languages

---
Web page: https://www.usmankhaliq.com/writing/notes-on-foundational-large-language-models-and-text-generat.html
