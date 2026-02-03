module.exports = {
    root: true,
    env: {
      node: true,
    },
    extends: [
      'plugin:vue/vue3-essential',
      'eslint:recommended'
    ],
    rules: {
      // defineProps 오류 방지
      'no-undef': 'off',
  
      // 컴포넌트 이름 다중 단어 제한 해제
      'vue/multi-word-component-names': 'off'
    }
  }
  