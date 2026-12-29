    function groupChatTimeline(items) {
      const blocks = []
      let trace = []
      const flush = () => {
        if (trace.length === 0) return
        blocks.push({ kind: 'trace', id: `trace-${trace[0].id}`, tools: trace })
        trace = []
      }
      const source = items || []
      for (let index = 0; index < source.length; index += 1) {
        const item = source[index]
        if (!item) continue
        if (item.kind === 'tool') {
          trace.push(item)
          continue
        }
        if (item.kind === 'assistant' && !item.text) {
          const keepInterrupted = item.interrupted === true
          const keepLastReasoning = index === source.length - 1 && Boolean(item.reasoning)
          if (!keepInterrupted && !keepLastReasoning) continue
          flush()
          blocks.push(item)
          continue
        }
        flush()
        blocks.push(item)
      }
      flush()
      return blocks
    }
