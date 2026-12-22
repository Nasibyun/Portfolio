import cplusplus from 'devicon/icons/cplusplus/cplusplus-original.svg';
import python from 'devicon/icons/python/python-original.svg';
import javascript from 'devicon/icons/javascript/javascript-original.svg';
import java from 'devicon/icons/java/java-original.svg';
import c from 'devicon/icons/c/c-original.svg';
import sqldeveloper from 'devicon/icons/sqldeveloper/sqldeveloper-original.svg';
import react from 'devicon/icons/react/react-original.svg';
import nextjs from 'devicon/icons/nextjs/nextjs-plain.svg';
import fastapi from 'devicon/icons/fastapi/fastapi-original.svg';
import html5 from 'devicon/icons/html5/html5-original.svg';
import css3 from 'devicon/icons/css3/css3-original.svg';
import tailwindcss from 'devicon/icons/tailwindcss/tailwindcss-original.svg';
import pytorch from 'devicon/icons/pytorch/pytorch-original.svg';
import tensorflow from 'devicon/icons/tensorflow/tensorflow-original.svg';
import keras from 'devicon/icons/keras/keras-original.svg';
import huggingface from 'devicon/icons/huggingface/huggingface-original.svg';
import postgresql from 'devicon/icons/postgresql/postgresql-original.svg';
import mysql from 'devicon/icons/mysql/mysql-original.svg';
import mongodb from 'devicon/icons/mongodb/mongodb-original.svg';
import git from 'devicon/icons/git/git-original.svg';
import github from 'devicon/icons/github/github-original.svg';
import vscode from 'devicon/icons/vscode/vscode-original.svg';
import vercel from 'devicon/icons/vercel/vercel-original.svg';
import docker from 'devicon/icons/docker/docker-original.svg';
import opencv from 'devicon/icons/opencv/opencv-original.svg';
import cmake from 'devicon/icons/cmake/cmake-original.svg';
import { SiRender } from "react-icons/si";
import { Network, Braces, Images } from 'lucide-react';

const icons = {
  "C++": cplusplus,
  "Python": python,
  "JavaScript": javascript,
  "Java": java,
  "C": c,
  "SQL": sqldeveloper,
  "React": react,
  "Next.js": nextjs,
  "FastAPI": fastapi,
  "HTML": html5,
  "CSS": css3,
  "Tailwind CSS": tailwindcss,
  "PyTorch": pytorch,
  "TensorFlow": tensorflow,
  "Keras": keras,
  "Hugging Face Spaces": huggingface,
  "PostgreSQL": postgresql,
  "MySQL": mysql,
  "MongoDB": mongodb,
  "Git": git,
  "GitHub": github,
  "VS Code": vscode,
  "Vercel": vercel,
  "Docker": docker,
  "OpenCV": opencv,
  "CMake": cmake,
};
const symbols = { Render: SiRender, CNNs: Network, CodeBERT: Braces, 'Data augmentation': Images };
export default function DevIcon({name}) {
  const Symbol = symbols[name];
  if(Symbol) return <Symbol className="devicon" aria-hidden="true"/>;
  const invert = ['GitHub','Next.js','Vercel'].includes(name);
  return <img className={'devicon'+(invert ? ' invert' : '')} src={icons[name]} alt="" draggable="false" />;
}
