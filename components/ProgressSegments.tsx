import { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';

interface ProgressSegmentsProps {
  stepIndex: number;
  totalSteps?: number;
}

type SegmentStatus = 'completed' | 'active' | 'future';

interface SegmentProps {
  status: SegmentStatus;
}

const SEGMENT_WIDTH = 40;

const Segment = ({ status }: SegmentProps) => {
  const fillWidth = useRef(new Animated.Value(status === 'completed' ? SEGMENT_WIDTH : 0)).current;

  useEffect(() => {
    const toValue = status === 'completed' ? SEGMENT_WIDTH : status === 'active' ? SEGMENT_WIDTH : 0;

    if (status === 'active') {
      fillWidth.setValue(0);
    }

    Animated.timing(fillWidth, {
      toValue,
      duration: status === 'active' ? 350 : 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [fillWidth, status]);

  return (
    <View className="h-1 w-10 overflow-hidden rounded-full bg-[#E6ECF5]">
      <Animated.View style={{ width: fillWidth }} className="h-1 rounded-full bg-[#2563EB]" />
    </View>
  );
};

export const ProgressSegments = ({ stepIndex, totalSteps = 4 }: ProgressSegmentsProps) => {
  return (
    <View className="flex-row items-center justify-center gap-3">
      {Array.from({ length: totalSteps }, (_, index) => {
        const status: SegmentStatus = index < stepIndex ? 'completed' : index === stepIndex ? 'active' : 'future';

        return <Segment key={`segment-${index}`} status={status} />;
      })}
    </View>
  );
};
