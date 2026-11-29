const EXPERIENCE_RANK = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
  Expert: 4,
};

const normalizeSkillName = (name = '') =>
  name
    .toLowerCase()
    .replace(/\.js\b/g, 'js')
    .replace(/[^a-z0-9+#/\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Checks whether two skill strings refer to the same or closely related skill.
 * Returns 1 for exact normalized match, 0.75 for strong substring/token match, or 0.
 */
const skillSimilarity = (skillA, skillB) => {
  const a = normalizeSkillName(skillA);
  const b = normalizeSkillName(skillB);
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.includes(b) || b.includes(a)) return 0.8;

  const tokensA = new Set(a.split(' ').filter((t) => t.length > 1));
  const tokensB = new Set(b.split(' ').filter((t) => t.length > 1));
  let overlap = 0;
  for (const token of tokensA) {
    if (tokensB.has(token)) overlap += 1;
  }
  if (overlap > 0) {
    return Math.min(0.75, overlap / Math.max(tokensA.size, tokensB.size));
  }
  return 0;
};

/**
 * Computes matched skill pairs between teacher's offered skills and learner's wanted skills.
 */
const findSkillMatches = (offeredList = [], wantedList = []) => {
  const matches = [];
  for (const offered of offeredList) {
    let best = null;
    for (const wanted of wantedList) {
      const sim = skillSimilarity(offered.name, wanted.name);
      if (sim > 0 && (!best || sim > best.similarity)) {
        best = {
          offeredSkill: offered.name,
          offeredLevel: offered.level || 'Intermediate',
          wantedSkill: wanted.name,
          wantedLevel: wanted.level || 'Beginner',
          similarity: sim,
        };
      }
    }
    if (best) matches.push(best);
  }
  return matches;
};

/**
 * Deterministic Compatibility Scoring Formula (0 - 100):
 * 1. Mutual Skill Compatibility: up to 50 points
 *    - Two-way mutual match (A teaches B & B teaches A): 35 base + up to 15 depth/quality bonus
 *    - One-way match only: up to 22 points (prioritizing genuine two-way exchanges)
 * 2. Availability Compatibility: up to 20 points (shared days + shared time slots)
 * 3. Learning Mode Preference: up to 15 points (Online / Offline / Both)
 * 4. Experience Level Compatibility: up to 10 points (mentor level >= learner target)
 * 5. Reputation / Rating Bonus: up to 5 points (ratingAverage & completed sessions)
 */
const calculateCompatibility = (currentUser, candidateUser) => {
  const skillsUserCanLearn = findSkillMatches(
    candidateUser.skillsToTeach || [],
    currentUser.skillsToLearn || []
  );

  const skillsUserCanTeach = findSkillMatches(
    currentUser.skillsToTeach || [],
    candidateUser.skillsToLearn || []
  );

  const isMutualExchange = skillsUserCanLearn.length > 0 && skillsUserCanTeach.length > 0;
  const hasOneWayMatch = skillsUserCanLearn.length > 0 || skillsUserCanTeach.length > 0;

  // 1. Mutual Skill Compatibility (0 - 50)
  let skillScore = 0;
  if (isMutualExchange) {
    const learnQuality = Math.max(...skillsUserCanLearn.map((m) => m.similarity));
    const teachQuality = Math.max(...skillsUserCanTeach.map((m) => m.similarity));
    const pairCountBonus = Math.min(5, (skillsUserCanLearn.length + skillsUserCanTeach.length - 2) * 2.5);
    skillScore = Math.round(35 + ((learnQuality + teachQuality) / 2) * 10 + pairCountBonus);
    skillScore = Math.min(50, skillScore);
  } else if (hasOneWayMatch) {
    const allMatched = [...skillsUserCanLearn, ...skillsUserCanTeach];
    const maxSim = Math.max(...allMatched.map((m) => m.similarity));
    const countBonus = Math.min(4, (allMatched.length - 1) * 2);
    skillScore = Math.min(22, Math.round(18 * maxSim + countBonus));
  }

  // 2. Availability Compatibility (0 - 20)
  const myDays = new Set(currentUser.availability?.days || []);
  const theirDays = new Set(candidateUser.availability?.days || []);
  const sharedDays = [...myDays].filter((d) => theirDays.has(d));

  const mySlots = new Set(currentUser.availability?.timeSlots || []);
  const theirSlots = new Set(candidateUser.availability?.timeSlots || []);
  const sharedSlots = [...mySlots].filter((s) => theirSlots.has(s));

  const dayScore = myDays.size && theirDays.size ? Math.min(12, Math.round((sharedDays.length / Math.min(myDays.size, theirDays.size)) * 12)) : 4;
  const slotScore = mySlots.size && theirSlots.size ? Math.min(8, Math.round((sharedSlots.length / Math.min(mySlots.size, theirSlots.size)) * 8)) : 3;
  const availabilityScore = Math.min(20, dayScore + slotScore);

  // 3. Learning Preference / Mode Compatibility (0 - 15)
  let modeScore = 6;
  const myMode = currentUser.preferredMode || 'Online';
  const theirMode = candidateUser.preferredMode || 'Online';
  if (myMode === theirMode) {
    modeScore = 15;
  } else if (myMode === 'Both' || theirMode === 'Both') {
    modeScore = 13;
  }

  // 4. Experience Level Compatibility (0 - 10)
  let experienceScore = 5;
  if (skillsUserCanLearn.length > 0) {
    const diffs = skillsUserCanLearn.map((m) => {
      const mentorRank = EXPERIENCE_RANK[m.offeredLevel] || 2;
      const learnerRank = EXPERIENCE_RANK[m.wantedLevel] || 1;
      return mentorRank >= learnerRank ? 10 : Math.max(4, 10 - (learnerRank - mentorRank) * 3);
    });
    experienceScore = Math.round(diffs.reduce((a, b) => a + b, 0) / diffs.length);
  } else {
    const myRank = EXPERIENCE_RANK[currentUser.experienceLevel] || 2;
    const theirRank = EXPERIENCE_RANK[candidateUser.experienceLevel] || 2;
    experienceScore = Math.max(4, 10 - Math.abs(myRank - theirRank) * 2);
  }

  // 5. Rating & Reputation Bonus (0 - 5)
  const ratingAvg = candidateUser.ratingAverage || 0;
  const ratingScore = ratingAvg > 0 ? Math.min(5, Math.round((ratingAvg / 5) * 5)) : 2;

  const totalScore = Math.min(
    100,
    Math.max(0, skillScore + availabilityScore + modeScore + experienceScore + ratingScore)
  );

  const experienceCompatibilityLabel =
    experienceScore >= 9 ? 'High' : experienceScore >= 6 ? 'Moderate' : 'Developing';
  const availabilityCompatibilityLabel =
    availabilityScore >= 15 ? 'Strong Overlap' : availabilityScore >= 9 ? 'Partial Overlap' : 'Flexible Needed';

  return {
    matchScore: totalScore,
    isMutualExchange,
    skillsYouCanLearn: skillsUserCanLearn.map((m) => ({
      skill: m.offeredSkill,
      theirLevel: m.offeredLevel,
      yourGoalLevel: m.wantedLevel,
    })),
    skillsYouCanTeach: skillsUserCanTeach.map((m) => ({
      skill: m.offeredSkill,
      yourLevel: m.offeredLevel,
      theirGoalLevel: m.wantedLevel,
    })),
    sharedDays,
    sharedTimeSlots: sharedSlots,
    experienceCompatibility: experienceCompatibilityLabel,
    availabilityCompatibility: availabilityCompatibilityLabel,
    modeCompatibility: myMode === theirMode || myMode === 'Both' || theirMode === 'Both' ? 'Compatible' : 'Different Mode',
    breakdown: {
      skillScore,
      availabilityScore,
      modeScore,
      experienceScore,
      ratingScore,
    },
  };
};

module.exports = {
  calculateCompatibility,
  skillSimilarity,
  normalizeSkillName,
};
