import { Stack } from "expo-router";
import { ServingsProvider } from "../context/servings";

export default function Layout() {
    return (
        <ServingsProvider>
            <Stack />
        </ServingsProvider>
    );
}