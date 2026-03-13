import Text "mo:core/Text";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";

actor {
  let tasks = Map.empty<Nat, Task>();
  let events = Map.empty<Nat, Event>();
  let healthRecords = Map.empty<Nat, HealthRecord>();
  var globalTaskId = 0;
  var globalEventId = 0;
  var globalHealthRecordId = 0;
  var nextGroceryItemId = 0;

  var groceryItems : [GroceryItem] = [];

  type Task = {
    id : Nat;
    title : Text;
    assignedTo : Text;
    description : Text;
    deadline : Time.Time;
    status : Text;
    createdBy : Text;
    createdAt : Time.Time;
  };

  type Event = {
    id : Nat;
    title : Text;
    type_ : Text;
    description : Text;
    date : Time.Time;
    createdBy : Text;
  };

  type HealthRecord = {
    id : Nat;
    type_ : Text;
    title : Text;
    notes : Text;
    scheduledAt : Time.Time;
    recurring : Bool;
    createdBy : Text;
  };

  type GroceryItem = {
    id : Nat;
    familyId : Text;
    name : Text;
    quantity : Nat;
    addedBy : Text;
    completed : Bool;
  };

  public query ({ caller }) func getAllTasks() : async [Task] {
    tasks.values().toArray();
  };

  public query ({ caller }) func getOpenTasks() : async [Task] {
    tasks.values().toArray().filter(func(task) { task.status == "open" });
  };

  public query ({ caller }) func getTasksByUser(userId : Text) : async [Task] {
    tasks.values().toArray().filter(func(task) { task.assignedTo == userId });
  };

  public query ({ caller }) func getOpenTasksByUser(userId : Text) : async [Task] {
    tasks.values().toArray().filter(
      func(task) {
        task.assignedTo == userId and task.status == "open"
      }
    );
  };

  public shared ({ caller }) func createTask(title : Text, assignedTo : Text, description : Text, deadline : Time.Time, createdBy : Text) : async Task {
    globalTaskId += 1;
    let task : Task = {
      id = globalTaskId;
      title;
      assignedTo;
      description;
      deadline;
      status = "open";
      createdBy;
      createdAt = Time.now();
    };

    tasks.add(globalTaskId, task);
    task;
  };

  public shared ({ caller }) func updateTask(id : Nat, title : Text, assignedTo : Text, description : Text, deadline : Time.Time) : async Task {
    switch (tasks.get(id)) {
      case (null) { Runtime.trap("Task not found") };
      case (?existingTask) {
        let updatedTask : Task = {
          id = existingTask.id;
          title;
          assignedTo;
          description;
          deadline;
          status = existingTask.status;
          createdBy = existingTask.createdBy;
          createdAt = existingTask.createdAt;
        };
        tasks.add(id, updatedTask);
        updatedTask;
      };
    };
  };

  public shared ({ caller }) func completeTask(id : Nat) : async Task {
    switch (tasks.get(id)) {
      case (null) { Runtime.trap("Task not found") };
      case (?existingTask) {
        let completedTask : Task = {
          id = existingTask.id;
          title = existingTask.title;
          assignedTo = existingTask.assignedTo;
          description = existingTask.description;
          deadline = existingTask.deadline;
          status = "completed";
          createdBy = existingTask.createdBy;
          createdAt = existingTask.createdAt;
        };
        tasks.add(id, completedTask);
        completedTask;
      };
    };
  };

  public shared ({ caller }) func deleteTask(id : Nat) : async () {
    if (tasks.get(id) == null) {
      Runtime.trap("Task not found");
    };
    tasks.remove(id);
  };

  public shared ({ caller }) func createEvent(title : Text, type_ : Text, description : Text, date : Time.Time, createdBy : Text) : async Event {
    globalEventId += 1;
    let event : Event = {
      id = globalEventId;
      title;
      type_;
      description;
      date;
      createdBy;
    };

    events.add(globalEventId, event);
    event;
  };

  public shared ({ caller }) func updateEvent(id : Nat, title : Text, type_ : Text, description : Text, date : Time.Time) : async Event {
    switch (events.get(id)) {
      case (null) { Runtime.trap("Event not found") };
      case (?existingEvent) {
        let updatedEvent : Event = {
          id = existingEvent.id;
          title;
          type_;
          description;
          date;
          createdBy = existingEvent.createdBy;
        };
        events.add(id, updatedEvent);
        updatedEvent;
      };
    };
  };

  public shared ({ caller }) func deleteEvent(id : Nat) : async () {
    if (events.get(id) == null) {
      Runtime.trap("Event not found");
    };
    events.remove(id);
  };

  public query ({ caller }) func getUpcomingEvents() : async [Event] {
    let now = Time.now();
    events.values().toArray().filter(func(event) { event.date > now });
  };

  public query ({ caller }) func getEventsByType(type_ : Text) : async [Event] {
    events.values().toArray().filter(func(event) { event.type_ == type_ });
  };

  public shared ({ caller }) func addHealthRecord(type_ : Text, title : Text, notes : Text, scheduledAt : Time.Time, recurring : Bool, createdBy : Text) : async HealthRecord {
    globalHealthRecordId += 1;
    let record : HealthRecord = {
      id = globalHealthRecordId;
      type_;
      title;
      notes;
      scheduledAt;
      recurring;
      createdBy;
    };
    healthRecords.add(globalHealthRecordId, record);
    record;
  };

  public shared ({ caller }) func updateHealthRecord(id : Nat, type_ : Text, title : Text, notes : Text, scheduledAt : Time.Time, recurring : Bool) : async HealthRecord {
    switch (healthRecords.get(id)) {
      case (null) { Runtime.trap("Health record not found") };
      case (?existingRecord) {
        let updatedRecord : HealthRecord = {
          id = existingRecord.id;
          type_;
          title;
          notes;
          scheduledAt;
          recurring;
          createdBy = existingRecord.createdBy;
        };
        healthRecords.add(id, updatedRecord);
        updatedRecord;
      };
    };
  };

  public shared ({ caller }) func deleteHealthRecord(id : Nat) : async () {
    if (healthRecords.get(id) == null) {
      Runtime.trap("Health record not found");
    };
    healthRecords.remove(id);
  };

  public query ({ caller }) func getRecordsByCreator(createdBy : Text) : async [HealthRecord] {
    healthRecords.values().toArray().filter(
      func(record) {
        record.createdBy == createdBy;
      }
    );
  };

  public query ({ caller }) func getRecordById(id : Nat) : async ?HealthRecord {
    healthRecords.get(id);
  };

  public shared ({ caller }) func addGroceryItem(familyId : Text, name : Text, quantity : Nat, addedBy : Text) : async Nat {
    for (item in groceryItems.values()) {
      if (item.name == name and item.familyId == familyId) {
        return item.id;
      };
    };

    let newItem = {
      id = nextGroceryItemId;
      familyId;
      name;
      quantity;
      addedBy;
      completed = false;
    };

    nextGroceryItemId += 1;
    groceryItems := groceryItems.concat([newItem]);
    newItem.id;
  };

  public shared ({ caller }) func completeGroceryItem(itemId : Nat) : async () {
    groceryItems := groceryItems.map(
      func(item) {
        if (item.id == itemId) {
          {
            id = item.id;
            familyId = item.familyId;
            name = item.name;
            quantity = item.quantity;
            addedBy = item.addedBy;
            completed = true;
          };
        } else { item };
      }
    );
  };

  public query ({ caller }) func getGroceryList(familyId : Text) : async [GroceryItem] {
    groceryItems.filter(func(item) { item.familyId == familyId and not item.completed });
  };

  public shared ({ caller }) func clearGroceryList(familyId : Text) : async () {
    groceryItems := groceryItems.filter(func(item) { item.familyId != familyId or item.completed });
  };
};
