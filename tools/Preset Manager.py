"""Standalone JSON editor. Run with Python 3 and Tk."""
import json
import os
from pathlib import Path
import sys
import tempfile
import tkinter as tk
from tkinter import messagebox, ttk

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from catalog import FILES, BASE, read


def commit(key, old, selected, name, tags, delete=False):
    name, tags = name.strip(), tags.strip()
    data = dict(old)
    if delete:
        del data[selected]
    else:
        if not name or name.casefold() == "none" or not tags:
            raise ValueError("Enter a name and tags. None is reserved.")
        if "|" in name and any(not part.strip() for part in name.split("|")):
            raise ValueError("Enter both the group and variation.")
        name = " | ".join(s.strip() for s in name.split("|"))
        if any(k != selected and k.casefold() == name.casefold() for k in old):
            raise ValueError("This name is already in use.")
        if selected:
            data = {name if k == selected else k: tags if k == selected else v for k,v in old.items()}
        else:
            data[name] = tags
    if read(key) != old:
        raise ValueError("File changed in another window. Reload before saving.")
    dest = BASE / (FILES[key] + ".json")
    with tempfile.NamedTemporaryFile("w", encoding="utf8", dir=BASE, delete=False) as temp:
        json.dump(data, temp, ensure_ascii=False, indent=2)
        temp.write(chr(10))
    try:
        os.replace(temp.name, dest)
    finally:
        Path(temp.name).unlink(missing_ok=True)


def main():
    root = tk.Tk()
    root.title("Portrait Studio  /  Preset Manager")
    root.geometry("840x505")
    root.minsize(680,430)
    root.configure(bg="#191c22")
    style = ttk.Style()
    style.theme_use("clam")
    bg, fg, panel = "#191c22", "#f3f4f7", "#2b303a"
    style.configure(".", background=bg, foreground=fg, font=("Segoe UI",10))
    style.configure("TButton", background=panel, padding=8, borderwidth=0)
    style.map("TButton", background=[("active","#485878")])
    style.configure("Save.TButton", background="#345ab4")
    style.configure("TCombobox", fieldbackground=panel, arrowcolor=fg)
    style.map("TCombobox",fieldbackground=[("readonly",panel)],foreground=[("readonly",fg)])
    root.columnconfigure(1,weight=1)
    root.rowconfigure(2,weight=1)
    ttk.Label(root,text="Portrait Studio",font=("Segoe UI",18,"bold")).grid(row=0,column=0,sticky="w",padx=18,pady=15)
    status = tk.StringVar()
    ttk.Label(root,textvariable=status).grid(row=0,column=1,sticky="w")
    category=ttk.Combobox(root,state="readonly",values=list(FILES.values()),width=28)
    category.grid(row=1,column=0,sticky="ew",padx=18)
    category.current(0)
    field=dict(bg=panel,fg=fg,relief="flat",font=("Segoe UI",11),highlightthickness=0)
    search=tk.Entry(root,insertbackground=fg,**field)
    search.grid(row=1,column=1,sticky="ew",ipady=5,padx=(120,18))
    ttk.Label(root,text="Search names").grid(row=1,column=1,sticky="w")
    left=ttk.Frame(root)
    left.grid(row=2,column=0,sticky="nsew",padx=18,pady=14)
    scroll=ttk.Scrollbar(left)
    scroll.pack(side="right",fill="y")
    listing=tk.Listbox(left,width=31,exportselection=False,yscrollcommand=scroll.set,selectbackground="#345ab4",**field)
    listing.pack(fill="both",expand=True)
    scroll.config(command=listing.yview)
    right=ttk.Frame(root)
    right.grid(row=2,column=1,sticky="nsew",padx=(0,18),pady=12)
    ttk.Label(right,text="Preset name").pack(anchor="w")
    title=tk.Entry(right,insertbackground=fg,**field)
    title.pack(fill="x",ipady=6,pady=5)
    hint=tk.StringVar()
    ttk.Label(right,textvariable=hint,wraplength=360).pack(anchor="w",pady=(0,12))
    ttk.Label(right,text="Prompt tags").pack(anchor="w")
    body=tk.Text(right,wrap="word",width=24,height=5,insertbackground=fg,padx=8,pady=8,**field)
    body.pack(fill="both",expand=True,pady=5)
    state={}
    def clear():
        state["selected"]=None
        listing.selection_clear(0,"end")
        title.delete(0,"end")
        body.delete("1.0","end")
    def show(event=None):
        clear()
        listing.delete(0,"end")
        for k in sorted(state["data"],key=str.casefold):
            if search.get().casefold() in k.casefold():
                listing.insert("end",k)
        status.set(f'{listing.size()} presets shown')
    def load(event=None):
        key=list(FILES)[category.current()]
        state.update(key=key,data={})
        try:
            state["data"]=read(key)
        except (ValueError,OSError) as exc:
            messagebox.showerror("Cannot read catalog",str(exc))
        search.delete(0,"end")
        hint.set("Use Group | Variation for grouped presets." if key in ("pose","outfit") else "Use Day | Place, Night | Place or Automatic | Place." if key=="environment" else "Select an item to edit it, or choose New.")
        show()
    def choose(event):
        if not listing.curselection():
            return
        name=listing.get(listing.curselection()[0])
        state["selected"]=name
        title.delete(0,"end")
        title.insert(0,name)
        body.delete("1.0","end")
        body.insert("1.0",state["data"][name])
    def save(delete=False):
        sel=state["selected"]
        if delete and (not sel or not messagebox.askyesno("Delete preset",f"Delete {sel}?",default="no")):
            return
        try:
            commit(state["key"],state["data"],sel,title.get(),body.get("1.0","end"),delete)
        except (OSError,ValueError,KeyError) as exc:
            messagebox.showerror("Cannot save",str(exc))
            return
        load()
        status.set("Deleted" if delete else "Saved. Refresh ComfyUI to update the list.")
    category.bind("<<ComboboxSelected>>",load)
    search.bind("<KeyRelease>",show)
    listing.bind("<<ListboxSelect>>",choose)
    actions=ttk.Frame(root)
    actions.grid(row=3,column=0,columnspan=2,sticky="ew",padx=18,pady=(0,15))
    for name,cmd in [("New",clear),("Reload",load),("Delete",lambda:save(True)),("Save",save)]:
        ttk.Button(actions,text=name,command=cmd,style="Save.TButton" if name=="Save" else "TButton").pack(side="right" if name=="Save" else "left",padx=3)
    load()
    root.mainloop()


if __name__ == "__main__":
    main()
