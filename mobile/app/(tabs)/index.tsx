import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  TouchableOpacity,
  StyleSheet
} from "react-native";
import axios from "axios";

// ⚠️ CHANGE THIS if using phone/emulator
const API_URL = "http://localhost:5000";

export default function HomeScreen() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [notes, setNotes] = useState<any[]>([]);
  const [editId, setEditId] = useState<string | null>(null);

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/notes`);
      setNotes(res.data);
    } catch (err) {
      console.log("Error loading notes", err);
    }
  };

  const saveNote = async () => {
    if (!title || !content) return;

    try {
      if (editId) {
        await axios.put(`${API_URL}/api/notes/${editId}`, {
          title,
          content
        });
        setEditId(null);
      } else {
        await axios.post(`${API_URL}/api/notes`, {
          title,
          content
        });
      }

      setTitle("");
      setContent("");
      loadNotes();
    } catch (err) {
      console.log("Error saving note", err);
    }
  };

  const editNote = (note: any) => {
    setTitle(note.title);
    setContent(note.content);
    setEditId(note.id);
  };

  const deleteNote = async (id: string) => {
    try {
      await axios.delete(`${API_URL}/api/notes/${id}`);
      loadNotes();
    } catch (err) {
      console.log("Error deleting note", err);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>QuickNote</Text>

      <TextInput
        style={styles.input}
        placeholder="Title"
        placeholderTextColor="#555"
        value={title}
        onChangeText={setTitle}
      />

      <TextInput
        style={styles.input}
        placeholder="Content"
        placeholderTextColor="#555"
        value={content}
        onChangeText={setContent}
      />

      <Button
        title={editId ? "Update Note" : "Add Note"}
        onPress={saveNote}
      />

      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.noteBox}>
            <Text style={styles.noteTitle}>{item.title}</Text>
            <Text style={{ color: "black" }}>{item.content}</Text>

            <TouchableOpacity onPress={() => editNote(item)}>
              <Text style={{ color: "blue" }}>Edit</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => deleteNote(item.id)}>
              <Text style={{ color: "red" }}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
    padding: 20,
    paddingTop: 50
  },
  heading: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 20,
    color: "black"
  },
  input: {
    borderWidth: 1,
    borderColor: "black",
    color: "black",
    padding: 10,
    marginBottom: 10,
    backgroundColor: "white"
  },
  noteBox: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginTop: 10,
    backgroundColor: "#f5f5f5"
  },
  noteTitle: {
    fontWeight: "bold",
    color: "black"
  }
});