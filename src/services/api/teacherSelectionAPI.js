import { teacherAPI } from './teacherAPI';

export const teacherSelectionAPI = {
  simplify: async (text, targetGrade = 'K-2') => {
    return teacherAPI.post('/selection/simplify', {
      text,
      targetGrade,
    });
  },

  redraft: async (text, style) => {
    return teacherAPI.post('/selection/redraft', {
      text,
      style,
    });
  },

  expand: async (text) => {
    return teacherAPI.post('/selection/expand', {
      text,
    });
  },

  translate: async (text, targetLanguage) => {
    return teacherAPI.post('/selection/translate', {
      text,
      targetLanguage,
    });
  },
};

export default teacherSelectionAPI;
