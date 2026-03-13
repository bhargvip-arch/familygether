import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Task {
    id: bigint;
    status: string;
    title: string;
    assignedTo: string;
    createdAt: Time;
    createdBy: string;
    description: string;
    deadline: Time;
}
export interface HealthRecord {
    id: bigint;
    title: string;
    createdBy: string;
    recurring: boolean;
    type: string;
    notes: string;
    scheduledAt: Time;
}
export type Time = bigint;
export interface GroceryItem {
    id: bigint;
    name: string;
    completed: boolean;
    addedBy: string;
    quantity: bigint;
    familyId: string;
}
export interface Event {
    id: bigint;
    title: string;
    date: Time;
    createdBy: string;
    type: string;
    description: string;
}
export interface backendInterface {
    addGroceryItem(familyId: string, name: string, quantity: bigint, addedBy: string): Promise<bigint>;
    addHealthRecord(type: string, title: string, notes: string, scheduledAt: Time, recurring: boolean, createdBy: string): Promise<HealthRecord>;
    clearGroceryList(familyId: string): Promise<void>;
    completeGroceryItem(itemId: bigint): Promise<void>;
    completeTask(id: bigint): Promise<Task>;
    createEvent(title: string, type: string, description: string, date: Time, createdBy: string): Promise<Event>;
    createTask(title: string, assignedTo: string, description: string, deadline: Time, createdBy: string): Promise<Task>;
    deleteEvent(id: bigint): Promise<void>;
    deleteHealthRecord(id: bigint): Promise<void>;
    deleteTask(id: bigint): Promise<void>;
    getAllTasks(): Promise<Array<Task>>;
    getEventsByType(type: string): Promise<Array<Event>>;
    getGroceryList(familyId: string): Promise<Array<GroceryItem>>;
    getOpenTasks(): Promise<Array<Task>>;
    getOpenTasksByUser(userId: string): Promise<Array<Task>>;
    getRecordById(id: bigint): Promise<HealthRecord | null>;
    getRecordsByCreator(createdBy: string): Promise<Array<HealthRecord>>;
    getTasksByUser(userId: string): Promise<Array<Task>>;
    getUpcomingEvents(): Promise<Array<Event>>;
    updateEvent(id: bigint, title: string, type: string, description: string, date: Time): Promise<Event>;
    updateHealthRecord(id: bigint, type: string, title: string, notes: string, scheduledAt: Time, recurring: boolean): Promise<HealthRecord>;
    updateTask(id: bigint, title: string, assignedTo: string, description: string, deadline: Time): Promise<Task>;
}
