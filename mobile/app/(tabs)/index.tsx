import React, { useState } from "react";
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

const API_URL = "http://localhost:5000";

export default function HomeScreen() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [token, setToken] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [notes, setNotes] = useState<any[]>([]);
  const [editId, setEditId] = useState<string | null>(null);

  const register = async () => {
    try {
      await axios.post(`${API_URL}/api/auth/register`, {
        name,
        email,
        password
      });
      alert("Registered successfully. Now login.");
    } catch (error: any) {
      alert(error.response?.data?.message || "Registration failed");
    }
  };

  const login = async () => {
    try {
      const res = await axios.post(`${API_URL}/api/auth/login`, {
        email,
        password
      });

      setToken(res.data.token);
      setIsLoggedIn(true);
      alert("Login successful");
      loadNotes(res.data.token);
    } catch (error: any) {
      alert(error.response?.data?.message || "Login failed");
    }
  };

  const loadNotes = async (authToken = token) => {
    const res = await axios.get(`${API_URL}/api/notes`, {
      headers: {
        Authorization: `Bearer ${authToken}`
      }
    });

    setNotes(res.data);
  };

  const saveNote = async () => {
    if (!title || !content) {
      alert("Please enter title and content");
      return;
    }

    const config = {
      headers: {
        Authorization: `Bearer ${token}`
      }
    };

    if (editId) {
      await axios.put(
        `${API_URL}/api/notes/${editId}`,
        { title, content },
        config
      );
      setEditId(null);
    } else {
      await axios.post(
        `${API_URL}/api/notes`,
        { title, content },
        config
      );
    }

    setTitle("");
    setContent("");
    loadNotes();
  };

  const editNote = (note: any) => {
    setTitle(note.title);
    setContent(note.content);
    setEditId(note.id);
  };

  const deleteNote = async (id: string) => {
    await axios.delete(`${API_URL}/api/notes/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    loadNotes();
  };

  const logout = () => {
    setIsLoggedIn(false);
    setToken("");
    setNotes([]);
    setEmail("");
    setPassword("");
  };

  if (!isLoggedIn) {
    return (
      <View style={styles.container}>
        <Text style={styles.heading}>QuickNote Login</Text>

        <TextInput
          style={styles.input}
          placeholder="Name for registration"
          placeholderTextColor="#555"
          value={name}
          onChangeText={setName}
        />

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#555"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#555"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <Button title="Register" onPress={register} />

        <View style={{ height: 10 }} />

        <Button title="Login" onPress={login} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>📝 QuickNote</Text>

      <Button title="Logout" onPress={logout} />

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
              <Text style={styles.edit}>Edit</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => deleteNote(item.id)}>
              <Text style={styles.delete}>Delete</Text>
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
    backgroundColor: "white",
    borderRadius: 8
  },
  noteBox: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    marginTop: 10,
    backgroundColor: "#f5f5f5",
    borderRadius: 10
  },
  noteTitle: {
    fontWeight: "bold",
    color: "black",
    fontSize: 16
  },
  edit: {
    color: "blue",
    marginTop: 8
  },
  delete: {
    color: "red",
    marginTop: 5
  }
});