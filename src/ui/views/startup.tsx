import React from "react";
import * as Progress from '@radix-ui/react-progress';
import { ReactComponent as LogoIcon } from '../assets/icons/logo.svg';
import useMessageHandler from "../hooks/useMessageHandler";
import { startupLoadProgress } from "../../common/messages/definitions";

export const StartupView: React.FunctionComponent = () => {
  const [progress, setProgress] = React.useState(0);
  const [progressMessage, setProgressMessage] = React.useState('Loading components...');

  useMessageHandler(startupLoadProgress, (data) => {
    const newProgress = Math.round((data.currentStep / data.totalSteps) * 100);
    setProgressMessage(data.message);
    setProgress((prev) => Math.max(newProgress, prev));
  }, []);
  
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '140px', alignItems: 'center'}}>
      <LogoIcon />
      <Progress.Root className="ProgressRoot" value={progress}>
        <Progress.Indicator
          className="ProgressIndicator"
          style={{ transform: `translateX(-${100 - progress}%)` }}
        />
      </Progress.Root>
      <h5 style={{ fontFamily: 'DM Mono', color: '#757575', fontSize: '12px'}}>{progressMessage}</h5>
    </div>
  );
};

export default StartupView;