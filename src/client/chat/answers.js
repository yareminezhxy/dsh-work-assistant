    function buildQuestionAnswerItems(questions, selections) {
      const answers = []
      for (const question of questions || []) {
        if (!question || typeof question.id !== 'string') continue
        const current = selections && selections[question.id]
        let selected = current && Array.isArray(current.selected)
          ? current.selected.filter(value => typeof value === 'string') : []
        const custom = current && typeof current.custom === 'string' ? current.custom.trim() : ''
        if (custom.length > 0 && question.multiSelect !== true) selected = []
        answers.push(custom ? { id: question.id, selected, custom } : { id: question.id, selected })
      }
      return answers
    }
