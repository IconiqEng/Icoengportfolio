"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import type { Project } from "../lib/content";

/** Native modal: focus trapping, Escape and background inertness come free. */
export default function ProjectDialog({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (project && el && !el.open) el.showModal();
  }, [project]);

  return (
    <dialog
      ref={dialog}
      className="project-dialog on-paper"
      aria-labelledby="project-dialog-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      {project && (
        <div className="project-dialog-body">
          {project.previewImage && (
            <div className="project-shot">
              <Image
                src={project.previewImage}
                alt={`${project.title} website`}
                fill
                sizes="(min-width: 1024px) 60rem, 100vw"
                className="object-cover object-top"
              />
            </div>
          )}
          <div className="p-6 sm:p-10">
            <h3 id="project-dialog-title" className="font-display text-3xl font-semibold tracking-[-0.045em] sm:text-5xl">
              {project.title}
            </h3>
            <p className="mt-2 font-serif text-2xl leading-tight italic">{project.category}</p>
            <p className="mt-6 max-w-[62ch]">{project.longDescription}</p>
            <div className="mt-8 grid gap-8 sm:grid-cols-2">
              <div>
                <h4 className="font-semibold">What it includes</h4>
                <ul className="mt-3 list-disc space-y-1 pl-5">
                  {project.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold">Focus and technology</h4>
                <p className="mt-3">{project.tags.join(", ")}</p>
              </div>
            </div>
            <div className="mt-10 flex flex-wrap gap-4">
              {project.liveUrl && (
                <a className="btn btn-primary" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                  Visit live site<span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
              <button type="button" className="btn btn-quiet" onClick={() => dialog.current?.close()}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
