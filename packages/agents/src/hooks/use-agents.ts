import { useShallow } from 'zustand/react/shallow';

import { useAgentsStore } from '@workspace/agents/store/agents-store';
import { useScreen } from '@workspace/ui/hooks/use-screen';

export function useAgents() {
  const screen = useScreen();

  const isMobile = screen !== 'xl' && screen !== '2xl';

  const { open, setOpen, isListed, setIsListed, branch, setBranch, input, setInput, files, setFiles } = useAgentsStore(
    useShallow((state) => ({
      open: state.open,
      setOpen: state.setOpen,
      isListed: state.isListed,
      setIsListed: state.setIsListed,
      branch: state.branch,
      setBranch: state.setBranch,
      input: state.input,
      setInput: state.setInput,
      files: state.files,
      setFiles: state.setFiles
    }))
  );

  return { isMobile, open, setOpen, isListed, setIsListed, branch, setBranch, input, setInput, files, setFiles };
}
