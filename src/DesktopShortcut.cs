using System;
using System.IO;
using System.Runtime.InteropServices;
using System.Runtime.InteropServices.ComTypes;
using System.Text;

// WScript.Shell.Save can lose non-ASCII characters in the desktop path.
// IShellLinkW and IPersistFile keep both the filename and arguments in Unicode.
public static class DesktopShortcut
{
    [ComImport, Guid("00021401-0000-0000-C000-000000000046")]
    private class ShellLink {}

    // The methods must appear in COM vtable order through SetPath.
    [ComImport, Guid("000214F9-0000-0000-C000-000000000046"),
     InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    private interface IShellLinkW
    {
        void GetPath([Out, MarshalAs(UnmanagedType.LPWStr)] StringBuilder text, int size, IntPtr data, uint flags);
        void GetIDList(out IntPtr list);
        void SetIDList(IntPtr list);
        void GetDescription([Out, MarshalAs(UnmanagedType.LPWStr)] StringBuilder text, int size);
        void SetDescription([MarshalAs(UnmanagedType.LPWStr)] string value);
        void GetWorkingDirectory([Out, MarshalAs(UnmanagedType.LPWStr)] StringBuilder text, int size);
        void SetWorkingDirectory([MarshalAs(UnmanagedType.LPWStr)] string value);
        void GetArguments([Out, MarshalAs(UnmanagedType.LPWStr)] StringBuilder text, int size);
        void SetArguments([MarshalAs(UnmanagedType.LPWStr)] string value);
        void GetHotkey(out short key);
        void SetHotkey(short key);
        void GetShowCmd(out int command);
        void SetShowCmd(int command);
        void GetIconLocation([Out, MarshalAs(UnmanagedType.LPWStr)] StringBuilder text, int size, out int index);
        void SetIconLocation([MarshalAs(UnmanagedType.LPWStr)] string path, int index);
        void SetRelativePath([MarshalAs(UnmanagedType.LPWStr)] string path, uint reserved);
        void Resolve(IntPtr window, uint flags);
        void SetPath([MarshalAs(UnmanagedType.LPWStr)] string path);
    }

    public static void Create(string file, string dir, string icon)
    {
        string target = Path.Combine(Environment.SystemDirectory, "wscript.exe");
        string script = Path.Combine(dir, "Launch.vbs");
        string args = "\"" + script + "\"";
        if (!File.Exists(target) || !File.Exists(script)) throw new FileNotFoundException("Launcher missing");
        if (File.Exists(file)) throw new IOException("Shortcut already exists");

        var link = (IShellLinkW)new ShellLink();
        link.SetPath(target);
        link.SetArguments(args);
        link.SetWorkingDirectory(dir);
        link.SetDescription("ChatGPT Display Tools");
        link.SetIconLocation(icon, 0);
        ((IPersistFile)link).Save(file, true);

        Verify(file, dir);
    }

    public static void Verify(string file, string dir)
    {
        string target = Path.Combine(Environment.SystemDirectory, "wscript.exe");
        string args = "\"" + Path.Combine(dir, "Launch.vbs") + "\"";
        var saved = (IShellLinkW)new ShellLink();
        ((IPersistFile)saved).Load(file, 0);
        var text = new StringBuilder(32768);
        saved.GetArguments(text, text.Capacity);
        if (text.ToString() != args) throw new IOException("Shortcut arguments changed");
        saved.GetPath(text, text.Capacity, IntPtr.Zero, 4);
        if (!String.Equals(text.ToString(), target, StringComparison.OrdinalIgnoreCase))
            throw new IOException("Shortcut target changed");
    }
}
