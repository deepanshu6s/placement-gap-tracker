const RoleRepository = require('../repositories/role.repository');

const RoleService = {
  async getAllRoles(activeOnly = true) {
    return await RoleRepository.findAll(activeOnly);
  },

  async getRoleById(id) {
    const role = await RoleRepository.findById(id);
    if (!role) throw new Error('Role not found');
    const requirements = await RoleRepository.getSkillRequirements(id);
    return { ...role, requirements };
  },

  async compareRoles(roleAId, roleBId) {
    const [roleA, roleB] = await Promise.all([
      RoleRepository.findById(roleAId),
      RoleRepository.findById(roleBId),
    ]);
    if (!roleA || !roleB) {
      throw new Error('Role not found');
    }
    const [reqsA, reqsB] = await Promise.all([
      RoleRepository.getSkillRequirements(roleAId),
      RoleRepository.getSkillRequirements(roleBId),
    ]);

    const mapA = new Map(reqsA.map((r) => [r.skill_id, r]));
    const mapB = new Map(reqsB.map((r) => [r.skill_id, r]));

    const shared_skills = [];
    const only_in_a = [];
    const only_in_b = [];

    for (const rA of reqsA) {
      if (mapB.has(rA.skill_id)) {
        const rB = mapB.get(rA.skill_id);
        shared_skills.push({
          skill_id: rA.skill_id,
          skill_name: rA.skill_name,
          skill_category: rA.skill_category,
          required_level_a: rA.required_level,
          weight_a: rA.weight,
          required_level_b: rB.required_level,
          weight_b: rB.weight,
          level_delta: rA.required_level - rB.required_level,
        });
      } else {
        only_in_a.push(rA);
      }
    }

    for (const rB of reqsB) {
      if (!mapA.has(rB.skill_id)) {
        only_in_b.push(rB);
      }
    }

    const unionCount = new Set([...mapA.keys(), ...mapB.keys()]).size;
    const overlap_percentage = unionCount > 0 ? Math.round((shared_skills.length / unionCount) * 100) : 0;

    return {
      role_a: roleA,
      role_b: roleB,
      overlap_percentage,
      shared_skills,
      only_in_a,
      only_in_b,
    };
  },

  async createRole(data, createdBy) {
    const existing = await RoleRepository.findByName(data.name);
    if (existing) throw new Error('Role with this name already exists');
    return await RoleRepository.create({ ...data, created_by: createdBy });
  },

  async updateRole(id, data) {
    const role = await RoleRepository.update(id, data);
    if (!role) throw new Error('Role not found');
    return role;
  },

  async deactivateRole(id) {
    const role = await RoleRepository.deactivate(id);
    if (!role) throw new Error('Role not found');
    
    // Clear student targets targeting this deactivated role
    await RoleRepository.clearStudentTargetRole(id);
    return role;
  },

  // Role Skill Requirements
  async getRequirements(roleId) {
    return await RoleRepository.getSkillRequirements(roleId);
  },

  async addRequirement(roleId, data) {
    return await RoleRepository.addSkillRequirement({ role_id: roleId, ...data });
  },

  async updateRequirement(roleId, skillId, data) {
    return await RoleRepository.updateSkillRequirement(roleId, skillId, data);
  },

  async removeRequirement(roleId, skillId) {
    return await RoleRepository.removeSkillRequirement(roleId, skillId);
  }
};

module.exports = RoleService;
