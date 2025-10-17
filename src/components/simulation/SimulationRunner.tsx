import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Play, Pause, RotateCcw, Zap, CheckCircle2 } from 'lucide-react';

interface SimulationRunnerProps {
  onRun: () => Promise<void> | void;
  onOptimize?: () => Promise<void> | void;
  onReset?: () => void;
  onSetBaseline?: () => void;
  isRunning?: boolean;
  progress?: number;
  canOptimize?: boolean;
  hasBaseline?: boolean;
  title?: string;
  description?: string;
}

export const SimulationRunner: React.FC<SimulationRunnerProps> = ({
  onRun,
  onOptimize,
  onReset,
  onSetBaseline,
  isRunning = false,
  progress = 0,
  canOptimize = true,
  hasBaseline = false,
  title = 'Simulation Controls',
  description = 'Run simulations and compare scenarios',
}) => {
  const [localRunning, setLocalRunning] = useState(false);
  const [localProgress, setLocalProgress] = useState(0);

  const running = isRunning || localRunning;
  const currentProgress = progress || localProgress;

  const handleRun = async () => {
    setLocalRunning(true);
    setLocalProgress(0);

    // Simulate progress for visual feedback
    const progressInterval = setInterval(() => {
      setLocalProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return prev;
        }
        return prev + 10;
      });
    }, 100);

    try {
      await Promise.resolve(onRun());
      setLocalProgress(100);
      setTimeout(() => {
        setLocalRunning(false);
        setLocalProgress(0);
      }, 500);
    } catch (error) {
      console.error('Simulation error:', error);
      setLocalRunning(false);
      setLocalProgress(0);
    } finally {
      clearInterval(progressInterval);
    }
  };

  const handleOptimize = async () => {
    if (!onOptimize) return;

    setLocalRunning(true);
    setLocalProgress(0);

    const progressInterval = setInterval(() => {
      setLocalProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return prev;
        }
        return prev + 5;
      });
    }, 200);

    try {
      await Promise.resolve(onOptimize());
      setLocalProgress(100);
      setTimeout(() => {
        setLocalRunning(false);
        setLocalProgress(0);
      }, 500);
    } catch (error) {
      console.error('Optimization error:', error);
      setLocalRunning(false);
      setLocalProgress(0);
    } finally {
      clearInterval(progressInterval);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress Bar */}
        {running && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {currentProgress < 100 ? 'Running simulation...' : 'Complete!'}
              </span>
              <span className="font-medium">{currentProgress.toFixed(0)}%</span>
            </div>
            <Progress value={currentProgress} />
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            onClick={handleRun}
            disabled={running}
            className="w-full"
            size="lg"
          >
            {running ? (
              <>
                <Pause className="mr-2 h-4 w-4" />
                Running...
              </>
            ) : (
              <>
                <Play className="mr-2 h-4 w-4" />
                Run Simulation
              </>
            )}
          </Button>

          {canOptimize && onOptimize && (
            <Button
              onClick={handleOptimize}
              disabled={running}
              variant="secondary"
              className="w-full"
              size="lg"
            >
              <Zap className="mr-2 h-4 w-4" />
              Auto-Optimize
            </Button>
          )}
        </div>

        {/* Secondary Actions */}
        <div className="grid grid-cols-2 gap-3">
          {onReset && (
            <Button
              onClick={onReset}
              disabled={running}
              variant="outline"
              className="w-full"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset
            </Button>
          )}

          {onSetBaseline && (
            <Button
              onClick={onSetBaseline}
              disabled={running}
              variant="outline"
              className="w-full"
            >
              <CheckCircle2 className="mr-2 h-4 w-4" />
              {hasBaseline ? 'Update Baseline' : 'Set Baseline'}
            </Button>
          )}
        </div>

        {/* Info */}
        <div className="text-xs text-muted-foreground space-y-1 pt-2 border-t">
          <p>
            <strong>Run Simulation:</strong> Calculate results with current parameters
          </p>
          {canOptimize && (
            <p>
              <strong>Auto-Optimize:</strong> Find best parameter configuration automatically
            </p>
          )}
          <p>
            <strong>Set Baseline:</strong> Save current results for comparison
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default SimulationRunner;
