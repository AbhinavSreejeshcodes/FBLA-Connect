import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';

import { ScreenContainer } from '@/components/ScreenContainer';
import { triggerSelectionHaptic } from '@/lib/haptics';
import { usePullToRefresh } from '@/lib/usePullToRefresh';

type MemberRole = 'Member' | 'Officer' | 'State Officer';

type Member = {
  id: string;
  name: string;
  chapter: string;
  role: MemberRole;
  initials: string;
  avatarColor: string;
};

type OfficerGroup = {
  id: string;
  title: string;
  officers: Member[];
};

type Team = {
  id: string;
  name: string;
  members: number;
  competition: string;
  status: string;
};

type ActivityItem = {
  id: string;
  title: string;
  detail: string;
  time: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconTintColor: string;
  iconBgClass: string;
};

type ChapterAnnouncement = {
  id: string;
  title: string;
  detail: string;
  time: string;
};

const SUGGESTED_CONNECTIONS: Member[] = [
  {
    id: 'member-1',
    name: 'Mia Thompson',
    chapter: 'Reston High School',
    role: 'Officer',
    initials: 'MT',
    avatarColor: '#E7EEFF',
  },
  {
    id: 'member-2',
    name: 'Carlos Nguyen',
    chapter: 'Hampton Roads Chapter',
    role: 'Member',
    initials: 'CN',
    avatarColor: '#E8F6EE',
  },
  {
    id: 'member-3',
    name: 'Ava Richardson',
    chapter: 'Virginia Beach High',
    role: 'State Officer',
    initials: 'AR',
    avatarColor: '#FDEFE3',
  },
  {
    id: 'member-4',
    name: 'Noah Lee',
    chapter: 'Falls Church Academy',
    role: 'Member',
    initials: 'NL',
    avatarColor: '#F2EAFE',
  },
];

const MY_CONNECTIONS: Member[] = [
  {
    id: 'connection-1',
    name: 'Jordan Smith',
    chapter: 'Reston High School',
    role: 'Officer',
    initials: 'JS',
    avatarColor: '#E7EEFF',
  },
  {
    id: 'connection-2',
    name: 'Priya Patel',
    chapter: 'Northern Virginia FBLA',
    role: 'Member',
    initials: 'PP',
    avatarColor: '#E8F6EE',
  },
  {
    id: 'connection-3',
    name: 'Ethan Johnson',
    chapter: 'Loudoun County Chapter',
    role: 'Member',
    initials: 'EJ',
    avatarColor: '#FDEFE3',
  },
];

const CHAPTER_ANNOUNCEMENTS: ChapterAnnouncement[] = [
  {
    id: 'chapter-announcement-1',
    title: 'Advisor Update: Meeting Room Change',
    detail: 'Tomorrow’s chapter meeting has moved to Room 304. Bring your project outline.',
    time: '2h ago',
  },
  {
    id: 'chapter-announcement-2',
    title: 'Competition Registration Reminder',
    detail: 'Business Law and Mobile App Development registration closes this Friday at 5 PM.',
    time: 'Yesterday',
  },
];

const OFFICER_DIRECTORY: OfficerGroup[] = [
  {
    id: 'national',
    title: 'National Officers',
    officers: [
      {
        id: 'officer-1',
        name: 'Nadia Reyes',
        chapter: 'FBLA National Board',
        role: 'State Officer',
        initials: 'NR',
        avatarColor: '#E7EEFF',
      },
      {
        id: 'officer-2',
        name: 'Aiden Brooks',
        chapter: 'FBLA National Board',
        role: 'State Officer',
        initials: 'AB',
        avatarColor: '#E8F6EE',
      },
    ],
  },
  {
    id: 'state',
    title: 'State Officers',
    officers: [
      {
        id: 'officer-3',
        name: 'Sarah Jenkins',
        chapter: 'Virginia Chapter',
        role: 'State Officer',
        initials: 'SJ',
        avatarColor: '#FDEFE3',
      },
      {
        id: 'officer-4',
        name: 'Diego Martinez',
        chapter: 'Virginia Chapter',
        role: 'State Officer',
        initials: 'DM',
        avatarColor: '#F2EAFE',
      },
    ],
  },
  {
    id: 'chapter',
    title: 'Chapter Officers',
    officers: [
      {
        id: 'officer-5',
        name: 'Emma Carter',
        chapter: 'Reston High School',
        role: 'Officer',
        initials: 'EC',
        avatarColor: '#E7EEFF',
      },
      {
        id: 'officer-6',
        name: 'Liam Robinson',
        chapter: 'Langley High School',
        role: 'Officer',
        initials: 'LR',
        avatarColor: '#E8F6EE',
      },
    ],
  },
];

const TEAM_CARDS: Team[] = [
  {
    id: 'team-1',
    name: 'Mobile App Development Team',
    members: 3,
    competition: 'NLC Prep Track',
    status: 'Open for 1 member',
  },
  {
    id: 'team-2',
    name: 'Website Design Crew',
    members: 4,
    competition: 'State Conference',
    status: 'Closed',
  },
];

const ACTIVITY_FEED: ActivityItem[] = [
  {
    id: 'activity-1',
    title: 'New chapter member joined',
    detail: 'Olivia Chen joined Reston High School chapter.',
    time: '1h ago',
    icon: 'person-add-outline',
    iconTintColor: '#1D4ED8',
    iconBgClass: 'bg-[#E8EEFC]',
  },
  {
    id: 'activity-2',
    title: 'Competition milestone',
    detail: 'Business Law Team qualified for regional finals.',
    time: '4h ago',
    icon: 'trophy-outline',
    iconTintColor: '#B7791F',
    iconBgClass: 'bg-[#FFF5D8]',
  },
  {
    id: 'activity-3',
    title: 'Officer announcement',
    detail: 'Chapter leadership workshop posted by your advisor.',
    time: 'Yesterday',
    icon: 'megaphone-outline',
    iconTintColor: '#7C3AED',
    iconBgClass: 'bg-[#F2EAFE]',
  },
];

const SEARCH_INPUT_PLACEHOLDER = 'Search members or chapters';

const rolePillContainerClass: Record<MemberRole, string> = {
  Member: 'bg-[#EFF4FF]',
  Officer: 'bg-[#EAF8F0]',
  'State Officer': 'bg-[#F2EAFE]',
};

const rolePillTextClass: Record<MemberRole, string> = {
  Member: 'text-[#365EEB]',
  Officer: 'text-[#18814F]',
  'State Officer': 'text-[#7C3AED]',
};

export default function NetworkScreen() {
  const [query, setQuery] = useState('');
  const [connectedIds, setConnectedIds] = useState<string[]>([]);
  const [joinedTeamIds, setJoinedTeamIds] = useState<string[]>([]);
  const [teamAction, setTeamAction] = useState<'create' | 'join' | 'view'>('view');
  const { refreshing, onRefresh } = usePullToRefresh();

  const normalizedQuery = query.trim().toLowerCase();

  const filteredSuggestedConnections = useMemo(() => {
    return SUGGESTED_CONNECTIONS.filter((member) => {
      if (normalizedQuery.length === 0) {
        return true;
      }

      return (
        member.name.toLowerCase().includes(normalizedQuery) ||
        member.chapter.toLowerCase().includes(normalizedQuery) ||
        member.role.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [normalizedQuery]);

  const filteredConnections = useMemo(() => {
    return MY_CONNECTIONS.filter((member) => {
      if (normalizedQuery.length === 0) {
        return true;
      }

      return (
        member.name.toLowerCase().includes(normalizedQuery) ||
        member.chapter.toLowerCase().includes(normalizedQuery) ||
        member.role.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [normalizedQuery]);

  const filteredOfficerGroups = useMemo(() => {
    return OFFICER_DIRECTORY.map((group) => ({
      ...group,
      officers: group.officers.filter((officer) => {
        if (normalizedQuery.length === 0) {
          return true;
        }

        return (
          officer.name.toLowerCase().includes(normalizedQuery) ||
          officer.chapter.toLowerCase().includes(normalizedQuery) ||
          group.title.toLowerCase().includes(normalizedQuery)
        );
      }),
    })).filter((group) => group.officers.length > 0);
  }, [normalizedQuery]);

  return (
    <ScreenContainer safeAreaClassName="bg-white" className="bg-white">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-24 pt-4"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#1D4ED8"
            colors={['#1D4ED8']}
            progressBackgroundColor="#FFFFFF"
          />
        }
      >
        <NetworkHeader query={query} onQueryChange={setQuery} />

        <MyChapterSection
          announcements={CHAPTER_ANNOUNCEMENTS}
          onOpenAnnouncements={() => {
            void triggerSelectionHaptic();
            router.push({ pathname: '/chapter-chat', params: { view: 'announcements' } });
          }}
          onOpenGroupChat={() => {
            void triggerSelectionHaptic();
            router.push({ pathname: '/chapter-chat', params: { view: 'chat' } });
          }}
        />

        <SuggestedConnections
          members={filteredSuggestedConnections}
          connectedIds={connectedIds}
          onConnect={(memberId) => {
            setConnectedIds((current) =>
              current.includes(memberId) ? current.filter((id) => id !== memberId) : [...current, memberId]
            );
          }}
        />

        <ConnectionsList
          members={filteredConnections}
          onMessage={(member) => {
            void triggerSelectionHaptic();
            router.push({
              pathname: `/messages/${member.id}`,
              params: {
                name: member.name,
                chapter: member.chapter,
                role: member.role,
                initials: member.initials,
                avatarColor: member.avatarColor,
              },
            });
          }}
        />

        <OfficerDirectory groups={filteredOfficerGroups} />

        <TeamsSection
          teams={TEAM_CARDS}
          action={teamAction}
          joinedTeamIds={joinedTeamIds}
          onActionChange={setTeamAction}
          onViewTeam={(teamId) => {
            setJoinedTeamIds((current) =>
              current.includes(teamId) ? current.filter((id) => id !== teamId) : [...current, teamId]
            );
          }}
        />

        <ActivityFeed items={ACTIVITY_FEED} />
      </ScrollView>
    </ScreenContainer>
  );
}

type NetworkHeaderProps = {
  query: string;
  onQueryChange: (value: string) => void;
};

function NetworkHeader({ query, onQueryChange }: NetworkHeaderProps) {
  return (
    <View>
      <Text className="font-urbanist-extrabold text-3xl text-[#1E2535]">Network</Text>
      <Text className="mt-2 font-urbanist text-base text-[#6A7892]">
        Connect with members, officers, and teams across FBLA.
      </Text>

      <View className="mt-5 flex-row items-center rounded-2xl border border-[#DFE6F2] bg-[#F7FAFF] px-4 py-3.5">
        <Ionicons name="search-outline" size={18} color="#8698B5" />
        <TextInput
          value={query}
          onChangeText={onQueryChange}
          placeholder={SEARCH_INPUT_PLACEHOLDER}
          placeholderTextColor="#8A9BB8"
          className="ml-3 flex-1 font-urbanist text-base text-[#1E2535]"
        />
      </View>
    </View>
  );
}

type MyChapterSectionProps = {
  announcements: ChapterAnnouncement[];
  onOpenAnnouncements: () => void;
  onOpenGroupChat: () => void;
};

function MyChapterSection({ announcements, onOpenAnnouncements, onOpenGroupChat }: MyChapterSectionProps) {
  return (
    <View className="mt-8">
      <Text className="font-urbanist-bold text-2xl text-[#1E2535]">My Chapter</Text>

      <View className="mt-3 rounded-2xl border border-[#DFE6F2] bg-white p-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <View className="h-10 w-10 items-center justify-center rounded-full bg-[#E8EEFC]">
              <Ionicons name="megaphone-outline" size={18} color="#1D4ED8" />
            </View>
            <View className="ml-2.5">
              <Text className="font-urbanist-semibold text-base text-[#1E2535]">Advisor Announcements</Text>
              <Text className="font-urbanist text-sm text-[#7B8CA8]">Chapter-wide updates</Text>
            </View>
          </View>
          <Pressable onPress={onOpenAnnouncements} className="rounded-full bg-[#EEF3FD] px-3 py-1.5">
            <Text className="font-urbanist-semibold text-sm text-[#365EEB]">Open</Text>
          </Pressable>
        </View>

        <View className="mt-3 gap-2">
          {announcements.slice(0, 2).map((announcement) => (
            <View key={announcement.id} className="rounded-xl bg-[#F7FAFF] px-3 py-2.5">
              <View className="flex-row items-center justify-between">
                <Text className="font-urbanist-semibold text-sm text-[#1E2535]">{announcement.title}</Text>
                <Text className="font-urbanist text-xs text-[#8A9BB8]">{announcement.time}</Text>
              </View>
              <Text className="mt-1 font-urbanist text-sm leading-5 text-[#5F7190]">{announcement.detail}</Text>
            </View>
          ))}
        </View>
      </View>

      <View className="mt-3 rounded-2xl border border-[#DFE6F2] bg-white p-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <View className="h-10 w-10 items-center justify-center rounded-full bg-[#EAF8F0]">
              <Ionicons name="chatbubbles-outline" size={18} color="#18814F" />
            </View>
            <View className="ml-2.5">
              <Text className="font-urbanist-semibold text-base text-[#1E2535]">Chapter Group Chat</Text>
              <Text className="font-urbanist text-sm text-[#7B8CA8]">GC with advisors and members</Text>
            </View>
          </View>
          <Pressable onPress={onOpenGroupChat} className="rounded-full bg-[#EEF3FD] px-3 py-1.5">
            <Text className="font-urbanist-semibold text-sm text-[#365EEB]">Open</Text>
          </Pressable>
        </View>

        <View className="mt-3 rounded-xl bg-[#F7FAFF] px-3 py-2.5">
          <Text className="font-urbanist text-sm leading-5 text-[#5F7190]">
            24 members active. New messages from Advisor Patel and Officer Team.
          </Text>
        </View>
      </View>
    </View>
  );
}

type SuggestedConnectionsProps = {
  members: Member[];
  connectedIds: string[];
  onConnect: (memberId: string) => void;
};

function SuggestedConnections({ members, connectedIds, onConnect }: SuggestedConnectionsProps) {
  return (
    <View className="mt-8">
      <View className="flex-row items-center justify-between">
        <Text className="font-urbanist-bold text-2xl text-[#1E2535]">Suggested Connections</Text>
        <Text className="font-urbanist-medium text-sm text-[#7284A2]">{members.length} found</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-3" contentContainerClassName="gap-3 pr-2">
        {members.length === 0 ? (
          <EmptyStateCard title="No suggestions found" description="Try a different search term to find members." />
        ) : (
          members.map((member) => {
            const isConnected = connectedIds.includes(member.id);

            return (
              <View key={member.id} className="w-52 rounded-2xl border border-[#DFE6F2] bg-white p-4 shadow-sm shadow-black/5">
                <ProfileAvatar initials={member.initials} bgColor={member.avatarColor} />
                <Text className="mt-3 font-urbanist-bold text-base text-[#1E2535]">{member.name}</Text>
                <Text className="mt-1 font-urbanist text-sm text-[#6A7892]">{member.chapter}</Text>
                <View className={`mt-2 self-start rounded-full px-2.5 py-1 ${rolePillContainerClass[member.role]}`}>
                  <Text className={`font-urbanist-semibold text-xs ${rolePillTextClass[member.role]}`}>{member.role}</Text>
                </View>
                <Pressable
                  onPress={() => {
                    void triggerSelectionHaptic();
                    onConnect(member.id);
                  }}
                  className={`mt-3 items-center rounded-xl px-3 py-2.5 ${isConnected ? 'bg-[#E8EEF9]' : 'bg-[#1D4ED8]'}`}
                >
                  <Text className={`font-urbanist-semibold text-sm ${isConnected ? 'text-[#4B5A77]' : 'text-white'}`}>
                    {isConnected ? 'Connected' : 'Connect'}
                  </Text>
                </Pressable>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

type ConnectionsListProps = {
  members: Member[];
  onMessage: (member: Member) => void;
};

function ConnectionsList({ members, onMessage }: ConnectionsListProps) {
  return (
    <View className="mt-8">
      <Text className="font-urbanist-bold text-2xl text-[#1E2535]">My Connections</Text>
      <View className="mt-3 overflow-hidden rounded-2xl border border-[#DFE6F2] bg-white">
        {members.length === 0 ? (
          <View className="p-4">
            <Text className="font-urbanist-semibold text-sm text-[#5F7190]">No connections match your search.</Text>
          </View>
        ) : (
          members.map((member, index) => (
            <View
              key={member.id}
              className={`flex-row items-center px-4 py-3.5 ${index !== members.length - 1 ? 'border-b border-[#E7EDF6]' : ''}`}
            >
              <ProfileAvatar initials={member.initials} bgColor={member.avatarColor} size="small" />
              <View className="ml-3 flex-1">
                <Text className="font-urbanist-semibold text-sm text-[#1E2535]">{member.name}</Text>
                  <Text className="mt-0.5 font-urbanist text-sm text-[#6A7892]">{member.chapter}</Text>
                </View>
              <Pressable onPress={() => onMessage(member)} className="rounded-xl bg-[#1D4ED8] px-3 py-2">
                <Text className="font-urbanist-semibold text-sm text-white">Message</Text>
              </Pressable>
            </View>
          ))
        )}
      </View>
    </View>
  );
}

type OfficerDirectoryProps = {
  groups: OfficerGroup[];
};

function OfficerDirectory({ groups }: OfficerDirectoryProps) {
  return (
    <View className="mt-8">
      <Text className="font-urbanist-bold text-2xl text-[#1E2535]">FBLA Officers Directory</Text>
      <View className="mt-3 rounded-2xl border border-[#DFE6F2] bg-white p-4">
        {groups.length === 0 ? (
          <Text className="font-urbanist text-sm text-[#6A7892]">No officers found for your search.</Text>
        ) : (
          groups.map((group, groupIndex) => (
            <View key={group.id} className={`${groupIndex === 0 ? '' : 'mt-4'} ${groupIndex !== groups.length - 1 ? 'border-b border-[#E7EDF6] pb-4' : ''}`}>
              <Text className="font-urbanist-semibold text-base text-[#4B5E7D]">{group.title}</Text>
              <View className="mt-2 gap-2.5">
                {group.officers.map((officer) => (
                  <View key={officer.id} className="flex-row items-center rounded-xl bg-[#F7FAFF] px-3 py-2.5">
                    <ProfileAvatar initials={officer.initials} bgColor={officer.avatarColor} size="small" />
                    <View className="ml-2.5 flex-1">
                      <Text className="font-urbanist-semibold text-sm text-[#1E2535]">{officer.name}</Text>
                      <Text className="mt-0.5 font-urbanist text-sm text-[#6A7892]">
                        {officer.role} • {officer.chapter}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color="#8EA0BE" />
                  </View>
                ))}
              </View>
            </View>
          ))
        )}
      </View>
    </View>
  );
}

type TeamsSectionProps = {
  teams: Team[];
  action: 'create' | 'join' | 'view';
  joinedTeamIds: string[];
  onActionChange: (nextAction: 'create' | 'join' | 'view') => void;
  onViewTeam: (teamId: string) => void;
};

function TeamsSection({ teams, action, joinedTeamIds, onActionChange, onViewTeam }: TeamsSectionProps) {
  return (
    <View className="mt-8">
      <Text className="font-urbanist-bold text-2xl text-[#1E2535]">Teams & Collaboration</Text>
      <View className="mt-3 flex-row gap-2">
        <ActionPill label="Create Team" active={action === 'create'} onPress={() => onActionChange('create')} />
        <ActionPill label="Join Team" active={action === 'join'} onPress={() => onActionChange('join')} />
        <ActionPill label="View Teams" active={action === 'view'} onPress={() => onActionChange('view')} />
      </View>

      <View className="mt-3 gap-3">
        {teams.map((team) => {
          const isJoined = joinedTeamIds.includes(team.id);

          return (
            <View key={team.id} className="rounded-2xl border border-[#DFE6F2] bg-white p-4 shadow-sm shadow-black/5">
              <View className="flex-row items-start justify-between">
                <View className="flex-1 pr-3">
                  <Text className="font-urbanist-bold text-lg text-[#1E2535]">{team.name}</Text>
                  <Text className="mt-1 font-urbanist text-sm text-[#6A7892]">{team.members} members</Text>
                  <Text className="mt-1 font-urbanist text-sm text-[#8A9BB8]">{team.competition}</Text>
                </View>
                <View className="rounded-full bg-[#EEF3FD] px-3 py-1.5">
                  <Text className="font-urbanist-semibold text-sm text-[#365EEB]">{team.status}</Text>
                </View>
              </View>

              <Pressable
                onPress={() => {
                  void triggerSelectionHaptic();
                  onViewTeam(team.id);
                }}
                className={`mt-3 items-center rounded-xl px-3 py-2.5 ${isJoined ? 'bg-[#E8EEF9]' : 'bg-[#1D4ED8]'}`}
              >
                <Text className={`font-urbanist-semibold text-sm ${isJoined ? 'text-[#4B5A77]' : 'text-white'}`}>
                  {isJoined ? 'Joined Team' : 'View Team'}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

type ActivityFeedProps = {
  items: ActivityItem[];
};

function ActivityFeed({ items }: ActivityFeedProps) {
  return (
    <View className="mt-8">
      <Text className="font-urbanist-bold text-2xl text-[#1E2535]">Networking Activity</Text>
      <View className="mt-3 gap-3">
        {items.map((item) => (
          <View key={item.id} className="rounded-2xl border border-[#DFE6F2] bg-white p-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <View className={`h-9 w-9 items-center justify-center rounded-full ${item.iconBgClass}`}>
                  <Ionicons name={item.icon} size={18} color={item.iconTintColor} />
                </View>
                <View className="ml-2.5">
                  <Text className="font-urbanist-semibold text-sm text-[#1E2535]">{item.title}</Text>
                  <Text className="font-urbanist text-sm text-[#8A9BB8]">{item.time}</Text>
                </View>
              </View>
              <Pressable
                onPressIn={() => {
                  void triggerSelectionHaptic();
                }}
                className="rounded-full bg-[#EEF3FD] px-3 py-1.5"
              >
                <Text className="font-urbanist-semibold text-sm text-[#365EEB]">View</Text>
              </Pressable>
            </View>
            <Text className="mt-2 font-urbanist text-sm leading-5 text-[#61718D]">{item.detail}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

type ProfileAvatarProps = {
  initials: string;
  bgColor: string;
  size?: 'default' | 'small';
};

function ProfileAvatar({ initials, bgColor, size = 'default' }: ProfileAvatarProps) {
  const sizeClass = size === 'small' ? 'h-10 w-10' : 'h-12 w-12';
  const textSizeClass = size === 'small' ? 'text-xs' : 'text-sm';

  return (
    <View className={`${sizeClass} items-center justify-center rounded-full`} style={{ backgroundColor: bgColor }}>
      <Text className={`font-urbanist-bold text-[#315DE6] ${textSizeClass}`}>{initials}</Text>
    </View>
  );
}

type ActionPillProps = {
  label: string;
  active: boolean;
  onPress: () => void;
};

function ActionPill({ label, active, onPress }: ActionPillProps) {
  return (
    <Pressable
      onPress={() => {
        void triggerSelectionHaptic();
        onPress();
      }}
      className={`rounded-full border px-4 py-2.5 ${active ? 'border-[#1D4ED8] bg-[#1D4ED8]' : 'border-[#D6E0F1] bg-[#F6F9FF]'}`}
    >
      <Text className={`font-urbanist-semibold text-sm ${active ? 'text-white' : 'text-[#5A6E90]'}`}>{label}</Text>
    </Pressable>
  );
}

type EmptyStateCardProps = {
  title: string;
  description: string;
};

function EmptyStateCard({ title, description }: EmptyStateCardProps) {
  return (
    <View className="w-60 rounded-2xl border border-[#DFE6F2] bg-white p-4">
      <Text className="font-urbanist-semibold text-sm text-[#1E2535]">{title}</Text>
      <Text className="mt-1 font-urbanist text-sm leading-5 text-[#6A7892]">{description}</Text>
    </View>
  );
}
