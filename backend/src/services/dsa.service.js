const DsaRepository = require('../repositories/dsa.repository');

const DsaService = {
  async getStudioOverview(studentId) {
    const topics = await DsaRepository.getTopicsWithProgress(studentId);
    const allProblems = topics.flatMap((t) => t.problems);
    const solved = allProblems.filter((p) => p.status === 'solved');

    return {
      topics,
      summary: {
        total_topics: topics.length,
        total_problems: allProblems.length,
        solved_count: solved.length,
        revision_count: allProblems.filter((p) => p.needs_revision).length,
        by_difficulty: {
          easy: solved.filter((p) => p.difficulty === 'easy').length,
          medium: solved.filter((p) => p.difficulty === 'medium').length,
          hard: solved.filter((p) => p.difficulty === 'hard').length,
        },
      },
    };
  },

  async addCustomProblem(studentId, data) {
    return DsaRepository.createProblem(studentId, data);
  },

  async updateProblemProgress(studentId, problemId, data) {
    return DsaRepository.upsertProgress(studentId, problemId, data);
  },
};

module.exports = DsaService;
