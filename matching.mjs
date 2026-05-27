const SENIORITY_SCORE = 20;
const SALARY_SCORE = 15;

export function rankCandidates(job, candidates) {
  return candidates
    .filter((candidate) => candidate.consentForMatching)
    .map((candidate) => {
      const matchedSkills = getMatchedSkills(job.requiredSkills, candidate.skills);
      const skillScore = Math.round(
        (matchedSkills.length / Math.max(job.requiredSkills.length, 1)) * 65,
      );
      const seniorityScore = candidate.seniority === job.seniority ? SENIORITY_SCORE : 0;
      const salaryScore =
        candidate.expectedSalary >= job.salaryMin && candidate.expectedSalary <= job.salaryMax
          ? SALARY_SCORE
          : 0;

      return {
        ...candidate,
        matchedSkills,
        score: skillScore + seniorityScore + salaryScore,
      };
    })
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}

export function redactContact(candidate) {
  const canShowContact = candidate.candidateApprovedContact && candidate.employerApprovedContact;

  return {
    email: canShowContact ? candidate.email : "雙方同意後揭露",
    phone: canShowContact ? candidate.phone : "雙方同意後揭露",
  };
}

function getMatchedSkills(requiredSkills, candidateSkills) {
  const normalizedCandidateSkills = candidateSkills.map((skill) => skill.toLowerCase());

  return requiredSkills.filter((skill) =>
    normalizedCandidateSkills.includes(skill.toLowerCase()),
  );
}
