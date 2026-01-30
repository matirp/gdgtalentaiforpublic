
import { User, Assessment, DrillType, ActivePackStatus, TrainingPack, UserRole } from '../types';

const USERS_KEY = 'talentai_users_map'; 
const CURRENT_USER_KEY = 'talentai_current_user';
const ASSESSMENTS_KEY = 'talentai_global_assessments';
const ACTIVE_PACK_KEY = 'talentai_active_pack';

export const TRAINING_PACKS: TrainingPack[] = [
  {
    id: 'strength-basics',
    name: 'Strength Basics',
    description: 'Build a solid foundation with essential upper and lower body movements.',
    icon: '🏋️',
    durationDays: 7,
    dailyDrills: [
      [DrillType.Squats, DrillType.PushUps],
      [DrillType.PlankHold, DrillType.ReverseLunges],
      [DrillType.BicepCurls, DrillType.Squats],
      [DrillType.Balance],
      [DrillType.PushUps, DrillType.PlankHold],
      [DrillType.ReverseLunges, DrillType.Squats],
      [DrillType.PushUps, DrillType.Squats, DrillType.PlankHold]
    ]
  }
];

export const dbService = {
  login: (email: string, role: UserRole, uid: string) => {
    const usersMap = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
    const existingUser = usersMap[uid];
    const user: User = {
      uid,
      email,
      full_name: existingUser?.full_name || email.split('@')[0],
      sport: existingUser?.sport || 'Not Specified',
      age: existingUser?.age || null,
      height: existingUser?.height || null,
      weight: existingUser?.weight || null,
      gender: existingUser?.gender || 'Not Specified',
      role: role 
    };
    usersMap[uid] = user;
    localStorage.setItem(USERS_KEY, JSON.stringify(usersMap));
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    return user;
  },

  getUser: (): User | null => {
    const data = localStorage.getItem(CURRENT_USER_KEY);
    return data ? JSON.parse(data) : null;
  },

  getAllAthletes: (): User[] => {
    const usersMap = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
    return Object.values(usersMap).filter((u: any) => u.role === 'athlete') as User[];
  },

  updateUser: (userData: Partial<User>) => {
    const current = dbService.getUser();
    if (!current) return;
    const updated = { ...current, ...userData };
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updated));
    const usersMap = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
    usersMap[updated.uid] = updated;
    localStorage.setItem(USERS_KEY, JSON.stringify(usersMap));
    return updated;
  },

  getAssessments: (athleteId?: string): Assessment[] => {
    const data = localStorage.getItem(ASSESSMENTS_KEY);
    const allAssessments: Assessment[] = data ? JSON.parse(data) : [];
    const currentUser = dbService.getUser();
    if (athleteId) {
      return allAssessments.filter((a) => a.athleteId === athleteId);
    }
    if (currentUser?.role === 'coach') {
      return allAssessments;
    }
    if (currentUser?.role === 'athlete') {
      return allAssessments.filter((a) => a.athleteId === currentUser.uid);
    }
    return [];
  },

  getPersonalBest: (drill: string, athleteId?: string): number | null => {
    const id = athleteId || dbService.getUser()?.uid;
    if (!id) return null;
    const assessments = dbService.getAssessments(id).filter(a => a.drill === drill);
    if (assessments.length === 0) return null;
    if (drill === DrillType.ReactionTime) {
      return Math.min(...assessments.map(a => a.score));
    }
    return Math.max(...assessments.map(a => a.score));
  },

  // NEW: Get the best assessment entries for all drill types attempted
  getAllRecords: (athleteId?: string): Assessment[] => {
    const id = athleteId || dbService.getUser()?.uid;
    if (!id) return [];
    const assessments = dbService.getAssessments(id);
    const drillTypes = Array.from(new Set(assessments.map(a => a.drill)));
    
    return drillTypes.map(drill => {
      const drillAssessments = assessments.filter(a => a.drill === drill);
      if (drill === DrillType.ReactionTime) {
        return drillAssessments.sort((a, b) => a.score - b.score)[0];
      }
      return drillAssessments.sort((a, b) => b.score - a.score)[0];
    });
  },

  addAssessment: (assessment: Omit<Assessment, 'id' | 'createdAt' | 'athleteId'>) => {
    const user = dbService.getUser();
    if (!user) return;
    const list = JSON.parse(localStorage.getItem(ASSESSMENTS_KEY) || '[]');
    const newEntry: Assessment = {
      ...assessment,
      athleteId: user.uid,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString()
    };
    const newList = [newEntry, ...list];
    localStorage.setItem(ASSESSMENTS_KEY, JSON.stringify(newList));
    return newEntry;
  },

  getDailyProgress: (): number => {
    return dbService.getAssessments().filter(a => 
      new Date(a.createdAt).toDateString() === new Date().toDateString()
    ).length;
  },

  getStreak: (): number => {
    const assessments = dbService.getAssessments();
    if (assessments.length === 0) return 0;
    const uniqueDates = Array.from(new Set(
      assessments.map(a => new Date(a.createdAt).toDateString())
    )).map(d => new Date(d)).sort((a, b) => b.getTime() - a.getTime());
    return uniqueDates.length;
  },

  getActivePack: (): (ActivePackStatus & { pack: TrainingPack }) | null => {
    const data = localStorage.getItem(ACTIVE_PACK_KEY);
    if (!data) return null;
    const status: ActivePackStatus = JSON.parse(data);
    const pack = TRAINING_PACKS.find(p => p.id === status.packId);
    if (!pack) return null;
    return { ...status, pack };
  }
};
