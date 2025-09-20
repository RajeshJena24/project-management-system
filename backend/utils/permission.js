export const isAdminOrProjectCreator = (user, project) => {
  const isAdmin = user.role === 'admin';
  const isProjectManagerCreator =
    user.role === 'project-manager' && project.projectManager.equals(user._id);

  return isAdmin || isProjectManagerCreator;
};
