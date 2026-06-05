import { Extension } from '@tiptap/core';
import { Plugin, PluginKey, Transaction, EditorState } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';

export interface AiCompletionOptions {
  getCompletion: (context: string) => Promise<string | null>;
  debounceTime: number;
}

const aiCompletionPluginKey = new PluginKey('aiCompletion');

export const AiCompletion = Extension.create<AiCompletionOptions>({
  name: 'aiCompletion',

  addOptions() {
    return {
      getCompletion: async () => null,
      debounceTime: 1500,
    };
  },

  addProseMirrorPlugins() {
    const options = this.options;
    let timeoutId: NodeJS.Timeout | null = null;
    let activeRequest = 0;

    return [
      new Plugin({
        key: aiCompletionPluginKey,
        state: {
          init() {
            return { suggestion: null, pos: null };
          },
          apply(tr: Transaction, value: any) {
            const meta = tr.getMeta(aiCompletionPluginKey);
            if (meta?.type === 'clear') {
              return { suggestion: null, pos: null };
            }
            if (meta?.type === 'set') {
              return {
                suggestion: meta.suggestion,
                pos: meta.pos,
              };
            }

            if (tr.docChanged || tr.selectionSet) {
              return { suggestion: null, pos: null };
            }

            return value;
          },
        },
        props: {
          decorations(state) {
            const pluginState = aiCompletionPluginKey.getState(state);
            if (!pluginState || !pluginState.suggestion || pluginState.pos === null) {
              return DecorationSet.empty;
            }

            const ghostNode = document.createElement('span');
            ghostNode.className = 'ai-ghost-text pointer-events-none opacity-40 italic';
            ghostNode.style.color = '#9ca3af';
            ghostNode.textContent = pluginState.suggestion;

            const dec = Decoration.widget(pluginState.pos, ghostNode, {
              side: 1, // cursor position relative to widget
            });

            return DecorationSet.create(state.doc, [dec]);
          },
          handleKeyDown(view, event) {
            const pluginState = aiCompletionPluginKey.getState(view.state);

            if (pluginState?.suggestion && pluginState.pos !== null) {
              if (event.key === 'Tab') {
                event.preventDefault();
                event.stopPropagation();
                view.dispatch(
                  view.state.tr
                    .insertText(pluginState.suggestion, pluginState.pos)
                    .setMeta(aiCompletionPluginKey, { type: 'clear' })
                );
                return true;
              }
              if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                view.dispatch(view.state.tr.setMeta(aiCompletionPluginKey, { type: 'clear' }));
                return true;
              }
            }
            return false;
          },
        },
        view() {
          return {
            update(view, prevState) {
              const state = view.state;
              const { doc, selection } = state;

              // Don't respond if nothing important changed
              if (prevState.doc.eq(doc) && prevState.selection.eq(selection)) {
                return;
              }

              if (timeoutId) clearTimeout(timeoutId);

              // Don't auto-fetch if we're actively highlighting something
              if (!selection.empty) {
                const existing = aiCompletionPluginKey.getState(prevState);
                if (existing?.suggestion) {
                   view.dispatch(state.tr.setMeta(aiCompletionPluginKey, { type: 'clear' }));
                }
                return;
              }

              timeoutId = setTimeout(async () => {
                const $pos = state.selection.$from;
                // Capture last ~400 characters inside current block or from doc
                const textBefore = doc.textBetween(Math.max(0, $pos.pos - 400), $pos.pos, '\n', '\n');

                if (!textBefore.trim() || textBefore.length < 10) return; // Wait until they write something meaningful

                const reqId = ++activeRequest;
                const suggestion = await options.getCompletion(textBefore);

                if (reqId !== activeRequest) return;
                if (!suggestion) return;

                // Ensure the cursor hasn't moved while fetching
                if (view.state.selection.$from.pos !== $pos.pos) return;

                view.dispatch(
                  view.state.tr.setMeta(aiCompletionPluginKey, {
                    type: 'set',
                    suggestion,
                    pos: $pos.pos,
                  })
                );
              }, options.debounceTime);
            },
            destroy() {
              if (timeoutId) clearTimeout(timeoutId);
            }
          };
        },
      }),
    ];
  },
});