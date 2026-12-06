import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Subject, Task, UserProfile, Habit, HabitCompletion } from '../types/study.ts';
import { fetchStudyData, studyDataClient, type StudyData } from '../services/dataClient.ts';
import { useAuth } from '../contexts/AuthContext.tsx';
import { addDays, calculateCurrentStreak, formatDisplayDate, getTodayKey } from '../utils/date.ts';
import { toggleCompletion } from '../utils/habits.ts';

export interface SubjectInput { name: string; color: string }
export interface TaskInput { title: string; notes?: string; subjectId: string | null; dueDate: string | null }
export interface WeeklyDayActivity { dateKey: string; label: string; count: number }
export interface WeeklySummary { days: WeeklyDayActivity[]; completedCount: number; activeDaysCount: number; goal: number }
interface StudyStoreValue {
  habits: Habit[]; completions: HabitCompletion[];
  saveHabit: (input: Partial<Habit> & Pick<Habit,'name'|'category'|'icon'|'schedule'|'archived'>) => void;
  toggleHabitCompletion: (habitId:string,date:string)=>void; deleteHabit:(id:string)=>void; setHabitState:(id:string,patch:Partial<Pick<Habit,'archived'|'pausedAt'>>)=>void;
  subjects: Subject[]; tasks: Task[]; profile: UserProfile; isLoading: boolean; dataReady: boolean; isSaving: boolean; isOnline: boolean; syncError: string | null;
  retrySync: () => Promise<void>;
  todayKey: string; subjectMap: Record<string, Subject>; todayTasks: Task[]; overdueTasks: Task[]; upcomingTasks: Task[]; completedTasks: Task[];
  completedTodayCount: number; totalCompletedCount: number; currentStreak: number; activityByDate: Record<string, number>; weeklySummary: WeeklySummary;
  addSubject: (input: SubjectInput) => Subject; updateSubject: (id: string, input: SubjectInput) => void; deleteSubject: (id: string) => void;
  addTask: (input: TaskInput) => Task; updateTask: (id: string, input: TaskInput) => void; toggleTask: (id: string) => void; deleteTask: (id: string) => void;
  updateProfile: (next: Partial<UserProfile>) => Promise<void>; clearWorkspace: () => void;
}
const StudyStoreContext = createContext<StudyStoreValue | null>(null);
function createId() { return typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2,9)}`; }
const emptyData = (): StudyData => ({ subjects:[], tasks:[], habits:[], completions:[] });
const DEFAULT_PROFILE: UserProfile = { displayName:'Student',email:'',academicFocus:'General Studies',weeklyGoal:10 };

export function StudyProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading, updateProfileMetadata } = useAuth();
  const [data,setData] = useState<StudyData>(emptyData);
  const [profile,setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [isLoading,setIsLoading] = useState(true);
  const [isWriteSaving,setIsWriteSaving] = useState(false);
  const [isProfileSaving,setIsProfileSaving] = useState(false);
  const [isRetrying,setIsRetrying] = useState(false);
  const [isOnline,setIsOnline] = useState(()=>typeof navigator==='undefined'||navigator.onLine);
  const [syncError,setSyncError] = useState<string|null>(null);
  const [dataOwnerId,setDataOwnerId] = useState<string|null>(null);
  const [todayKey,setTodayKey] = useState(getTodayKey);
  const requestId=useRef(0);
  const subjectId=useRef<string|null>(null);
  const pendingWrites=useRef(new Map<string,Array<(id:string)=>Promise<void>>>());
  const activeWrites=useRef(new Map<string,Promise<void>>());
  const pendingProfiles=useRef(new Map<string,UserProfile>());
  const userId=user?.id ?? null;
  const isSaving=isWriteSaving||isProfileSaving||isRetrying;
  const visibleData = dataOwnerId === userId && userId ? data : emptyData();
  const subjects=visibleData.subjects,tasks=visibleData.tasks,habits=visibleData.habits,completions=visibleData.completions;

  const refreshForUser=useCallback(async (targetId: string):Promise<boolean> => {
    const request=++requestId.current; setIsLoading(true); setSyncError(null);
    try {
      const fetched=await fetchStudyData(targetId);
      if(request!==requestId.current || subjectId.current!==targetId) return false;
      setData(fetched); setDataOwnerId(targetId);
      return true;
    } catch(e) {
      if(request===requestId.current && subjectId.current===targetId) setSyncError(e instanceof Error?e.message:'Could not load study data.');
      return false;
    } finally { if(request===requestId.current && subjectId.current===targetId) setIsLoading(false); }
  },[]);

  useEffect(()=>{
    if(authLoading) return;
    requestId.current++;
    for (const owner of pendingWrites.current.keys()) if (owner !== userId) pendingWrites.current.delete(owner);
    for (const owner of pendingProfiles.current.keys()) if (owner !== userId) pendingProfiles.current.delete(owner);
    subjectId.current=userId;
    const savedProfile=user?.user_metadata?.studiq_profile as {displayName?:string;contactEmail?:string;academicFocus?:string;weeklyGoal?:number}|undefined;
    setData(emptyData()); setDataOwnerId(null); setProfile({displayName:savedProfile?.displayName||user?.user_metadata?.full_name||DEFAULT_PROFILE.displayName,email:savedProfile?.contactEmail||user?.email||'',academicFocus:savedProfile?.academicFocus||DEFAULT_PROFILE.academicFocus,weeklyGoal:typeof savedProfile?.weeklyGoal==='number'?Math.min(100,Math.max(1,Math.round(savedProfile.weeklyGoal))):DEFAULT_PROFILE.weeklyGoal});
    setSyncError(null);
    if(!userId) { setIsLoading(false); return; }
    void refreshForUser(userId);
  },[authLoading,userId,user?.email,refreshForUser]);

  useEffect(()=>{const sync=()=>setTodayKey(getTodayKey());const timer=window.setInterval(sync,60_000);window.addEventListener('focus',sync);return()=>{window.clearInterval(timer);window.removeEventListener('focus',sync);};},[]);
  useEffect(()=>{const online=()=>setIsOnline(true),offline=()=>setIsOnline(false);window.addEventListener('online',online);window.addEventListener('offline',offline);return()=>{window.removeEventListener('online',online);window.removeEventListener('offline',offline);};},[]);

  const flushWrites=useCallback((owner:string):Promise<void>=>{
    const active=activeWrites.current.get(owner);if(active)return active;
    const runner=(async()=>{const queue=pendingWrites.current.get(owner);while(queue?.length){await queue[0]!(owner);queue.shift();}})();
    activeWrites.current.set(owner,runner);
    void runner.finally(()=>{if(activeWrites.current.get(owner)===runner)activeWrites.current.delete(owner);}).catch(()=>{});
    return runner;
  },[]);
  const persist = useCallback((operation: (id:string)=>Promise<void>) => {
    if(!userId) return;
    const owner=userId,queue=pendingWrites.current.get(owner)??[];queue.push(operation);pendingWrites.current.set(owner,queue);
    setIsWriteSaving(true);
    void flushWrites(owner).then(()=>{if(subjectId.current===owner){setSyncError(null);setIsWriteSaving(false);}}).catch(e=>{if(subjectId.current===owner){setIsWriteSaving(false);setSyncError(e instanceof Error?e.message:'Could not save study data. Your change is queued in this tab; retry sync to send it.');}});
  },[userId,flushWrites]);

  const addSubject=useCallback((input:SubjectInput):Subject=>{const s={id:createId(),name:input.name.trim(),color:input.color,createdAt:new Date().toISOString()};setData(d=>({...d,subjects:[...d.subjects,s]}));persist(id=>studyDataClient.saveSubject(id,s));return s;},[persist]);
  const updateSubject=useCallback((id:string,input:SubjectInput)=>{const s=subjects.find(x=>x.id===id);if(s)persist(owner=>studyDataClient.saveSubject(owner,{...s,name:input.name.trim(),color:input.color}));setData(d=>({...d,subjects:d.subjects.map(x=>x.id===id?{...x,name:input.name.trim(),color:input.color}:x)}));},[subjects,persist]);
  const deleteSubject=useCallback((id:string)=>{const detached=tasks.filter(t=>t.subjectId===id).map(t=>({...t,subjectId:null}));for(const t of detached)persist(owner=>studyDataClient.saveTask(owner,t));persist(owner=>studyDataClient.deleteSubject(owner,id));setData(d=>({...d,subjects:d.subjects.filter(s=>s.id!==id),tasks:d.tasks.map(t=>t.subjectId===id?{...t,subjectId:null}:t)}));},[tasks,persist]);
  const addTask=useCallback((input:TaskInput):Task=>{const notes=input.notes?.trim();const t:Task={id:createId(),title:input.title.trim(),...(notes?{notes}:{}),subjectId:input.subjectId||null,dueDate:input.dueDate||null,completed:false,completedDate:null,createdAt:new Date().toISOString()};setData(d=>({...d,tasks:[t,...d.tasks]}));persist(id=>studyDataClient.saveTask(id,t));return t;},[persist]);
  const updateTask=useCallback((id:string,input:TaskInput)=>{const old=tasks.find(t=>t.id===id);if(old){const notes=input.notes?.trim();persist(owner=>studyDataClient.saveTask(owner,{...old,title:input.title.trim(),notes:notes||undefined,subjectId:input.subjectId||null,dueDate:input.dueDate||null}));}setData(d=>({...d,tasks:d.tasks.map(t=>t.id===id?{...t,title:input.title.trim(),notes:input.notes?.trim()||undefined,subjectId:input.subjectId||null,dueDate:input.dueDate||null}:t)}));},[tasks,persist]);
  const toggleTask=useCallback((id:string)=>{const old=tasks.find(t=>t.id===id);if(old){const done=!old.completed;persist(owner=>studyDataClient.saveTask(owner,{...old,completed:done,completedDate:done?getTodayKey():null}));}setData(d=>({...d,tasks:d.tasks.map(t=>t.id===id?{...t,completed:!t.completed,completedDate:!t.completed?getTodayKey():null}:t)}));},[tasks,persist]);
  const deleteTask=useCallback((id:string)=>{setData(d=>({...d,tasks:d.tasks.filter(t=>t.id!==id)}));persist(owner=>studyDataClient.deleteTask(owner,id));},[persist]);
  const saveHabit=useCallback((input:Partial<Habit>&Pick<Habit,'name'|'category'|'icon'|'schedule'|'archived'>)=>{const id=input.id??createId();const old=habits.find(h=>h.id===id);const next:Habit={...old,...input,id,name:input.name.trim(),createdAt:old?.createdAt??new Date().toISOString()};persist(owner=>studyDataClient.saveHabit(owner,next));setData(d=>({...d,habits:old?d.habits.map(h=>h.id===id?next:h):[next,...d.habits]}));},[habits,persist]);
  const toggleHabitCompletion=useCallback((habitId:string,date:string)=>{const exists=completions.some(c=>c.habitId===habitId&&c.date===date);persist(owner=>exists?studyDataClient.deleteCompletion(owner,{habitId,date}):studyDataClient.saveCompletion(owner,{habitId,date}));setData(d=>({...d,completions:toggleCompletion(d.completions,habitId,date)}));},[completions,persist]);
  const deleteHabit=useCallback((id:string)=>{setData(d=>({...d,habits:d.habits.filter(h=>h.id!==id),completions:d.completions.filter(c=>c.habitId!==id)}));persist(owner=>studyDataClient.deleteHabit(owner,id));},[persist]);
  const setHabitState=useCallback((id:string,patch:Partial<Pick<Habit,'archived'|'pausedAt'>>)=>{const h=habits.find(x=>x.id===id);if(h)persist(owner=>studyDataClient.saveHabit(owner,{...h,...patch}));setData(d=>({...d,habits:d.habits.map(h=>h.id===id?{...h,...patch}:h)}));},[habits,persist]);
  const updateProfile=useCallback(async(next:Partial<UserProfile>)=>{if(!userId)throw new Error('Sign in before saving profile preferences.');const owner=userId;const value={...profile,...next,displayName:next.displayName?.trim()||profile.displayName,email:next.email?.trim()??profile.email,academicFocus:next.academicFocus?.trim()||profile.academicFocus,weeklyGoal:next.weeklyGoal===undefined?profile.weeklyGoal:Math.min(100,Math.max(1,Math.round(next.weeklyGoal)))};setIsProfileSaving(true);setSyncError(null);try{await updateProfileMetadata({displayName:value.displayName,contactEmail:value.email,academicFocus:value.academicFocus,weeklyGoal:value.weeklyGoal});if(subjectId.current!==owner)throw new Error('Account changed before preferences finished saving.');pendingProfiles.current.delete(owner);setProfile(value);}catch(e){if(subjectId.current===owner)pendingProfiles.current.set(owner,value);setSyncError(e instanceof Error?e.message:'Could not save profile preferences.');throw e;}finally{if(subjectId.current===owner)setIsProfileSaving(false);}},[profile,userId,updateProfileMetadata]);
  const clearWorkspace=useCallback(()=>{if(!userId)return;persist(owner=>studyDataClient.clearAccountData(owner));setData(emptyData());},[userId,persist]);
  const retrySync=useCallback(async()=>{if(!userId||!isOnline)return;const owner=userId;setIsRetrying(true);try{await flushWrites(owner);const profileRetry=pendingProfiles.current.get(owner);if(profileRetry){await updateProfileMetadata({displayName:profileRetry.displayName,contactEmail:profileRetry.email,academicFocus:profileRetry.academicFocus,weeklyGoal:profileRetry.weeklyGoal});pendingProfiles.current.delete(owner);if(subjectId.current===owner)setProfile(profileRetry);}if(await refreshForUser(owner))setSyncError(null);}catch(e){setSyncError(e instanceof Error?e.message:'Could not send queued changes.');}finally{if(subjectId.current===owner)setIsRetrying(false);}},[userId,isOnline,flushWrites,updateProfileMetadata,refreshForUser]);
  const dataReady=Boolean(userId&&dataOwnerId===userId);

  const subjectMap=useMemo(()=>Object.fromEntries(subjects.map(s=>[s.id,s])),[subjects]);
  const activityByDate=useMemo(()=>{const counts:Record<string,number>={};for(const t of tasks)if(t.completed&&t.completedDate)counts[t.completedDate]=(counts[t.completedDate]??0)+1;return counts;},[tasks]);
  const todayTasks=useMemo(()=>tasks.filter(t=>!t.completed&&t.dueDate===todayKey),[tasks,todayKey]);
  const overdueTasks=useMemo(()=>tasks.filter(t=>!t.completed&&t.dueDate!==null&&t.dueDate<todayKey).sort((a,b)=>(a.dueDate??'').localeCompare(b.dueDate??'')),[tasks,todayKey]);
  const upcomingTasks=useMemo(()=>tasks.filter(t=>!t.completed&&t.dueDate!==null&&t.dueDate>todayKey).sort((a,b)=>(a.dueDate??'').localeCompare(b.dueDate??'')),[tasks,todayKey]);
  const completedTasks=useMemo(()=>tasks.filter(t=>t.completed).sort((a,b)=>(b.completedDate??'').localeCompare(a.completedDate??'')),[tasks]);
  const completedTodayCount=activityByDate[todayKey]??0,totalCompletedCount=completedTasks.length,currentStreak=useMemo(()=>calculateCurrentStreak(activityByDate,todayKey),[activityByDate,todayKey]);
  const weeklySummary=useMemo<WeeklySummary>(()=>{const days:WeeklyDayActivity[]=[];let completedCount=0,activeDaysCount=0;for(let offset=-6;offset<=0;offset++){const dateKey=addDays(todayKey,offset),count=activityByDate[dateKey]??0;completedCount+=count;if(count>0)activeDaysCount++;days.push({dateKey,label:formatDisplayDate(dateKey,{weekday:'short'}),count});}return {days,completedCount,activeDaysCount,goal:profile.weeklyGoal};},[activityByDate,todayKey,profile.weeklyGoal]);
  const value=useMemo<StudyStoreValue>(()=>({habits,completions,saveHabit,toggleHabitCompletion,deleteHabit,setHabitState,subjects,tasks,profile,isLoading,dataReady,isSaving,isOnline,syncError,retrySync,todayKey,subjectMap,todayTasks,overdueTasks,upcomingTasks,completedTasks,completedTodayCount,totalCompletedCount,currentStreak,activityByDate,weeklySummary,addSubject,updateSubject,deleteSubject,addTask,updateTask,toggleTask,deleteTask,updateProfile,clearWorkspace}),[habits,completions,saveHabit,toggleHabitCompletion,deleteHabit,setHabitState,subjects,tasks,profile,isLoading,dataReady,isSaving,isOnline,syncError,retrySync,todayKey,subjectMap,todayTasks,overdueTasks,upcomingTasks,completedTasks,completedTodayCount,totalCompletedCount,currentStreak,activityByDate,weeklySummary,addSubject,updateSubject,deleteSubject,addTask,updateTask,toggleTask,deleteTask,updateProfile,clearWorkspace]);
  return <StudyStoreContext.Provider value={value}>{children}</StudyStoreContext.Provider>;
}
export function useStudyStore():StudyStoreValue {const ctx=useContext(StudyStoreContext);if(!ctx)throw new Error('useStudyStore must be used within StudyProvider');return ctx;}
