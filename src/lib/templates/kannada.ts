import type { SubjectTemplate } from "../types.ts";

export const KANNADA_TEMPLATE: SubjectTemplate = {
  key: "kannada",
  title: "Kannada Kali",
  subtitle: "Varnamale (49 Letters), Numbers (1-100), Everyday Vocabulary, Opposites & Conversational Kannada",
  badge: "Kannada Kali • 3 Topics",
  accentColor: "orange",
  iconName: "Languages",
  defaultGoal: "Build fluent foundational Kannada reading, numbers (1-100), core vocabulary, verb tenses, and everyday campus conversation.",
  recommendedExamId: "exam-kan-core",
  chapters: [
    {
      id: "kan-ch-1",
      title: "Kannada Script, Letters & Numerals",
      description: "The 49-letter Varnamale (Swaras, Vargeeya & Avargeeya Vyanjanas), numbers 1-100, and Jnanapith laureates.",
      order: 1,
    },
    {
      id: "kan-ch-2",
      title: "Vocabulary, Grammar & Conversation",
      description: "Action verbs, colors, directions, technical words, past tense (-daru), antonyms, and Q&A dialogue.",
      order: 2,
    },
  ],
  topics: [
    {
      id: "kan-script-numbers",
      chapterId: "kan-ch-1",
      title: "Kannada Varnamale (49 Letters) & Numbers 1-100",
      summary: "13 Swaras, 2 Anunasikas, 25 Vargeeya & 9 Avargeeya Vyanjanas, Kannada numerals, and Jnanapith awardees.",
      estimatedMinutes: 25,
      prerequisites: [],
      objectives: [
        "Count and group the 49 traditional Kannada letters: 13 Swaras (vowels), 2 Yogavahakas/Anunasikas (am, aha), 25 Vargeeya Vyanjanas, 9 Avargeeya Vyanjanas.",
        "Read and write Kannada numerals ೧–೧೦೦ (1 to 100).",
        "Identify Karnataka's 8 Jnanapeeta (Jnanpith) literary laureates (Kuvempu, Bendre, Shivaram Karanth, Masti, Gokak, Ananthamurthy, Girish Karnad, Kambar).",
      ],
      examTags: ["Kannada Kali Slides 2, 22-27"],
      lesson: {
        intuition:
          "Kannada Varnamale is phonetically symmetrical: 13 pure vowels, 2 nasal/aspirate modifiers, 5 structured grids of 5 classified consonants (ka-varga to pa-varga = 25), and 9 unclassified consonants = 49 letters total.",
        coreConcepts: [
          "Swaras (13 Vowels): ಅ (a), ಆ (aa), ಇ (i), ಈ (ee), ಉ (u), ಊ (uu), ಋ (ru), ಎ (e), ಏ (ee), ಐ (ai), ಒ (o), ಓ (oo), ಔ (ow), plus ಅಂ (Am), ಅಃ (Aha) Anunasikas.",
          "Consonants (34 total = 25 + 9): 25 Vargeeya Vyanjanas across 5 articulation rows (ka-nga, cha-nya, Ta-Na, ta-na, pa-ma) + 9 Avargeeya Vyanjanas (ya, ra, la, va, sha, shha, sa, ha, La).",
          "Kannada Digits & Heritage: ೧ (1), ೨ (2), ೩ (3), ೪ (4), ೫ (5), ೬ (6), ೭ (7), ೮ (8), ೯ (9), ೧೦ (10)... ೧೦೦ (100). Jnanpith classics include Kuvempu's Sri Ramayana Darshanam & Bendre's Naaku Tanti.",
        ],
        workedExample: {
          problem: "Verify how the 49 traditional Kannada chart letters break down by category.",
          steps: [
            "13 Swaras (Vowels) + 2 Anunasikas (Yogavahakas: Am, Aha) = 15 (Slides also group 13 vowels + 2 Anunasikas + 25 + 9 = 49).",
            "25 Classified Consonants (Vargeeya Vyanjana: 5 rows x 5 columns).",
            "9 Unclassified Consonants (Avargeeya Vyanjana: ಯ, ರ, ಲ, ವ, ಶ, ಷ, ಸ, ಹ, ಳ).",
            "13 + 2 + 25 + 9 = 49 letters.",
          ],
          answer: "49 letters: 13 Swaras + 2 Anunasikas + 25 Vargeeya + 9 Avargeeya Vyanjanas.",
        },
        realWorldLink: "Essential for reading Bengaluru bus boards, signage numerals, official Karnataka forms, and technical literacy.",
        commonMistake: "Confusing Vargeeya Vyanjanas (25 grouped consonants) with Avargeeya Vyanjanas (9 unclassified consonants).",
        checkQuestion: "How many classified consonants (Vargeeya Vyanjanas) exist in the traditional Kannada chart?",
      },
      questions: [
        {
          id: "kan-sn-q1",
          topicId: "kan-script-numbers",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "How many classified consonants (Vargeeya Vyanjanas) are in the Kannada Varnamale?",
          options: ["9", "13", "25", "49"],
          correctIndex: 2,
          hint: "There are 5 rows (ka, cha, Ta, ta, pa) of 5 letters each.",
          explanation: "There are 25 Vargeeya Vyanjanas (5x5), plus 9 Avargeeya Vyanjanas, 13 Swaras, and 2 Anunasikas = 49 total.",
          misconceptionNote: "9 is the count of Avargeeya (unclassified) consonants.",
        },
      ],
      flashcards: [
        { id: "fc-kan-1", topicId: "kan-script-numbers", front: "Kuvempu's Jnanpith Work", back: "Sri Ramayana Darshanam (First Kannada Jnanpith Award).", tag: "Literature" },
      ],
    },
    {
      id: "kan-vocab-grammar",
      chapterId: "kan-ch-2",
      title: "Everyday Vocabulary, Colors, Directions & Antonyms",
      summary: "Days Somavaara-Ravivaara, Dikkugalu, Family/Body/Tech terms, Opposites (Sari x tappu) & Past Tense.",
      estimatedMinutes: 25,
      prerequisites: ["kan-script-numbers"],
      objectives: [
        "Recall days of the week (Somavaara to Ravivaara), colors (Kempu, BiLi, Kappu, Hasiru, Niili), and 8 directions (Dikkugalu/Upadikkugalu).",
        "Translate everyday technical, family, body, vegetable, and animal words between English and Kannada.",
        "Form respectful plural past tense verbs (-daru, e.g., Maadu -> Maadidaru, Baa -> Bandaru) and antonyms (hosa x haLeya, beku x beda).",
      ],
      examTags: ["Kannada Kali Slides 5-21"],
      lesson: {
        intuition:
          "Learning daily nouns (colors, directions, vegetables, tech words like gaNaka yantra for computer) plus core antonym pairs and past-tense -daru endings unlocks instant practical comprehension.",
        coreConcepts: [
          "Directions & Days: Poorva (E), Paschima (W), Uttara (N), Dakshina (S) + Nairutya (SW), Aagneeya (SE), Eeshanya (NE), Vaayuvya (NW). Days: Somavaara (Mon) -> Bhanuvaara/Ravivaara (Sun).",
          "Technical & Household Terms: Computer = gaNaka yantra, Power = shakthi, Science = vijnana, Technology = tantrajnana, House = mane, Door = baagilu, Window = kitaki.",
          "Antonyms & Past Tense: Sari x tappu (right x wrong), hosa x haLeya (new x old), beku x beda (want x don't want), ninne x ivattu x naaLe (yesterday/today/tomorrow). Past tense: Kodu -> Kottaru, Baa -> Bandaru, Kali -> Kalitaru, Tinnu -> Tindaru.",
        ],
        workedExample: {
          problem: "Convert the root verbs Kodu (give), Baa (come), Bare (write), and Tinnu (eat) into Kannada respectful past tense.",
          steps: [
            "Kodu -> Kottaru",
            "Baa -> Bandaru",
            "Bare -> Baredaru",
            "Tinnu -> Tindaru",
          ],
          answer: "Kottaru, Bandaru, Baredaru, Tindaru.",
        },
        realWorldLink: "Directly useful for everyday Bengaluru communication, shopping, and 1st-semester Kannada Kali exams.",
        commonMistake: "Confusing past tense Bandaru ('came' from Baa) with regular -daru stems like Maadidaru ('did' from Maadu).",
        checkQuestion: "What does 'gaNaka yantra' mean in English, and what is the opposite of 'hosa' (new)?",
      },
      questions: [
        {
          id: "kan-vg-q1",
          topicId: "kan-vocab-grammar",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "What is the Kannada word for 'White' and the opposite of 'hosa' (new)?",
          options: ["Kempu / tappu", "BiLi / haLeya", "Hasiru / beda", "Kappu / doora"],
          correctIndex: 1,
          hint: "White = BiLi; Old = haLeya.",
          explanation: "In Kannada, BiLi means white (Red = Kempu, Black = kappu), and haLeya (old) is the opposite of hosa (new).",
          misconceptionNote: "Sari x tappu means right x wrong.",
        },
      ],
      flashcards: [
        { id: "fc-kan-2", topicId: "kan-vocab-grammar", front: "Kannada Technical Terms", back: "gaNaka yantra = Computer; tantrajnana = Technology; vidyuth = Electric; soura shakthi = Solar power.", tag: "Vocabulary" },
      ],
    },
    {
      id: "kan-conversation",
      chapterId: "kan-ch-2",
      title: "Conversational Kannada & Sentence Translation",
      summary: "Polite interrogatives (Nimma hesaru enu?, Ellige/Hege), everyday responses & English-to-Kannada sentences.",
      estimatedMinutes: 20,
      prerequisites: ["kan-vocab-grammar"],
      objectives: [
        "Ask and answer polite introductory questions using 'Nimma' (your respectful) and 'Nanna' (my).",
        "Translate everyday English statements into natural Kannada ('nanage gottilla', 'nanage swalpa niiru kodi', 'naaLe raja dina').",
        "Distinguish familiar singular ('Niinu' / 'Ninna') from polite respectful ('Niivu' / 'Nimma').",
      ],
      examTags: ["Kannada Kali Slides 3-4, 8-12"],
      lesson: {
        intuition:
          "Kannada conversation hinges on polite pronouns (Niivu = you polite, Avaru = they/he/she polite) paired with question words (enu = what, elli = where, hege = how, yaavudu = which, eshtu = how much).",
        coreConcepts: [
          "Core Questions: 'Nimma hesaru enu?' (What is your name?), 'Niivu hege iddira?' (How are you?), 'Niivu elli vaasavaagiddira?' (Where do you live?), 'Nimma kaaleju elli ide?' (Where is your college?).",
          "Respectful Answers: 'Nanna hesaru ...' (My name is ...), 'Nanna uuru Bengaluru' (My hometown is Bengaluru), 'Namma kaaleju Peenyadalli ide' (Our college is in Peenya).",
          "Essential Phrases: 'nanage gottilla' (I don't know), 'naaLe raja dina' (Tomorrow is a holiday), 'nanage swalpa niiru kodi' (Give me some water), 'idu oLLeya kaleju' (It is a good college).",
        ],
        workedExample: {
          problem: "Translate 'Tomorrow is a holiday. Give me some water.' into Kannada.",
          steps: [
            "'Tomorrow' = naaLe; 'holiday' = raja dina -> naaLe raja dina.",
            "'To me' = nanage; 'a little/some' = swalpa; 'water' = niiru; 'give (polite)' = kodi -> nanage swalpa niiru kodi.",
          ],
          answer: "NaaLe raja dina. Nanage swalpa niiru kodi.",
        },
        realWorldLink: "Builds practical spoken fluency around campus, Peenya, commuting, and family introductions.",
        commonMistake: "Using 'Ninna' / 'Niinu' (informal) instead of 'Nimma' / 'Niivu' when speaking to elders, teachers, or strangers.",
        checkQuestion: "How do you ask politely in Kannada: 'Which is your book?'",
      },
      questions: [
        {
          id: "kan-cv-q1",
          topicId: "kan-conversation",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "How do you say 'I don't know' in Kannada?",
          options: ["Ninage gotta?", "Nanage gottilla", "NaaLe raja dina", "Idara bele kadime"],
          correctIndex: 1,
          hint: "'-illa' negates knowing ('gottu').",
          explanation: "'Nanage gottilla' means 'I don't know', while 'Ninage gotta?' asks 'Do you know?'.",
          misconceptionNote: "'Idara bele kadime' means 'Its price is less'.",
        },
      ],
      flashcards: [
        { id: "fc-kan-3", topicId: "kan-conversation", front: "5 Essential Question Words", back: "enu (what), elli (where), hege (how), yaru (who), yavudu (which).", tag: "Conversation" },
      ],
    },
  ],
};
